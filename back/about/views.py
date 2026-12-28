from io import BytesIO
from zipfile import ZIP_DEFLATED, ZipFile

from django.conf import settings
from django.core.exceptions import PermissionDenied
from django.db import DatabaseError
from django.forms.models import model_to_dict
from django.http import FileResponse, Http404, HttpResponse, JsonResponse
from django.template.loader import render_to_string
from django.views.decorators.cache import never_cache
from django.views.decorators.http import require_safe
from PIL import Image

from .models import Direction, Experience, FORMATS, Profile, Project, Skill

CV = "Timofey-Grebnev-CV.pdf"
PORTRAIT = "timofey.webp"


def photo_name(profile):
    if not profile.show_photo:
        return ""
    if not profile.photo:
        return PORTRAIT
    with profile.photo.open("rb") as stream, Image.open(stream) as image:
        return "timofey." + FORMATS[image.format]


def split_items(text, sep):
    return [s.strip() for s in text.split(sep) if s.strip()]


def page(profile, photo):
    person = model_to_dict(profile, exclude=["photo", "pdf"])
    person.update(photo="./" + photo if photo else "", pdf="./" + CV)
    site = {"core": [], "tools": [], "projects": [], "directions": [],
            "experience": Experience.objects.filter(published=True)}
    for skill in Skill.objects.filter(published=True):
        site[skill.group].append(skill.title)
    for direction in Direction.objects.filter(published=True):
        site["directions"].append({
            "icon": direction.icon, "title": direction.title, "summary": direction.summary,
            "tags": split_items(direction.tags, ","),
        })
    for project in Project.objects.filter(published=True).prefetch_related("links"):
        site["projects"].append({
            "id": project.style, "title": project.title, "summary": project.summary,
            "task": project.task, "tags": split_items(project.tags, ","),
            "work": split_items(project.work, "\n"), "links": project.links.all(),
        })
    return render_to_string("about/portfolio.html", {"person": person, "site": site})


@require_safe
@never_cache
def resume(request):
    profile = Profile.objects.get(pk=1)
    return HttpResponse(page(profile, photo_name(profile)))


def open_public(profile, name):
    upload = profile.pdf if name == CV else profile.photo
    if upload:
        return upload.open("rb")
    return (settings.DIST_ROOT / name).open("rb")


@require_safe
@never_cache
def public_file(request, name):
    profile = Profile.objects.get(pk=1)
    if name != CV and name != photo_name(profile):
        raise Http404
    return FileResponse(open_public(profile, name), filename=name, as_attachment=name == CV)


@require_safe
@never_cache
def admin_file(request, name):
    if not request.user.has_perm("about.view_profile"):
        raise PermissionDenied
    profile = Profile.objects.get(pk=1)
    for upload in (profile.photo, profile.pdf):
        if upload and name == upload.name:
            return FileResponse(upload.open("rb"), as_attachment=True, content_type="application/octet-stream")
    raise Http404


@require_safe
@never_cache
def export_site(request):
    if not request.user.has_perm("about.change_profile"):
        raise PermissionDenied
    profile = Profile.objects.get(pk=1)
    photo = photo_name(profile)
    result = BytesIO()
    with ZipFile(result, "w", ZIP_DEFLATED) as archive:
        archive.writestr("index.html", page(profile, photo))
        for source in settings.DIST_ROOT.rglob("*"):
            rel = source.relative_to(settings.DIST_ROOT)
            if source.is_file() and (rel.parts[0] == "assets" or rel.as_posix() in {
                    "knot.webp", "knot-sm.webp", "favicon.svg", "icons.svg", "Manrope-LICENSE.txt"}):
                archive.write(source, rel.as_posix())
        for name in (photo, CV):
            if name:
                with open_public(profile, name) as stream:
                    archive.writestr(name, stream.read())
    result.seek(0)
    return FileResponse(result, as_attachment=True, filename="MyRezime-deploy.zip")


@require_safe
@never_cache
def health(request):
    try:
        ready = Profile.objects.filter(pk=1).exists() and (settings.DIST_ROOT / "assets").is_dir()
    except DatabaseError:
        ready = False
    return JsonResponse({"ready": ready}, status=200 if ready else 503)
