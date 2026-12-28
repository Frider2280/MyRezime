from io import BytesIO
from tempfile import TemporaryDirectory
from zipfile import ZipFile

from django.contrib.auth import get_user_model
from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.forms.models import model_to_dict
from PIL import Image

from .models import Direction, Profile, Project, Skill, ProjectLink, check_pdf, check_photo
from django.test import TestCase
from django.conf import settings


class ResumeTests(TestCase):
    def test_resume_and_assets(self):
        for file in settings.DIST_ROOT.rglob("*"):
            if file.is_file():
                path = "/" + file.relative_to(settings.DIST_ROOT).as_posix()
                with self.subTest(path=path):
                    self.assertEqual(self.client.get(path, secure=True).status_code, 200)
        reply = self.client.get("/", secure=True)
        self.assertContains(reply, "Тимофей Гребнев")
        self.assertContains(reply, "mailto:")

    def test_health(self):
        self.assertEqual(self.client.get("/health/", secure=True).json(), {"ready": True})

    def test_missing_page(self):
        self.assertEqual(self.client.get("/unavailable/", secure=True).status_code, 404)


class EditorTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        cls.owner = get_user_model().objects.create_superuser(username="editor", email="editor@example.org")
        cls.profile = Profile.objects.get(pk=1)

    def setUp(self):
        self.client.force_login(self.owner)

    def export(self):
        response = self.client.get("/admin/export/", secure=True)
        self.assertEqual(response.status_code, 200)
        return ZipFile(BytesIO(b"".join(response.streaming_content)))

    def edit(self, **overrides):
        data = model_to_dict(self.profile, exclude=("id", "photo", "pdf"))
        data.update(overrides)
        response = self.client.post("/admin/about/profile/1/change/", data, secure=True)
        if response.status_code == 200:
            self.fail(str(response.context["adminform"].form.errors))
        self.assertEqual(response.status_code, 302)

    def test_edit_and_export(self):
        self.assertContains(self.client.get("/admin/about/profile/", secure=True), "/admin/export/")
        self.edit(goal="Пример <script>1</script>", available="", github="")
        Skill.objects.filter(title="Ollama").update(published=False)
        Project.objects.filter(style="code").update(published=False)
        Skill.objects.create(group="tools", position=0, title="FastAPI")
        Project.objects.create(title="Новый проект", position=0, tags="A, B", work="a\nb", task="Тест", summary="Сайт")
        live = self.client.get("/", secure=True).content.decode()
        self.assertEqual(self.client.get("/index.html", secure=True).content.decode(), live)
        self.assertIn("Пример &lt;script&gt;1&lt;/script&gt;", live)
        self.assertIn("Анализ отзывов", live)
        self.assertLess(live.index("Новый проект"), live.index("Анализ отзывов"))
        self.assertLess(live.index("FastAPI"), live.index(">RAG<"))
        for item in ("Личный сайт-портфолио", "Открыт к предложениям", "github.com/", ">Ollama<"):
            self.assertNotIn(item, live)
        with self.export() as archive:
            self.assertEqual(live, archive.read("index.html").decode())
            self.assertSetEqual(set(archive.namelist()), {
                p.relative_to(settings.DIST_ROOT).as_posix() for p in settings.DIST_ROOT.rglob("*") if p.is_file()
            })

    def test_directions(self):
        reply = self.client.get("/", secure=True)
        self.assertContains(reply, "Направления разработки")
        self.assertContains(reply, "RAG и базы знаний")
        self.assertContains(self.client.get("/admin/about/direction/", secure=True), "ИИ-ассистенты")
        Direction.objects.filter(title="RAG и базы знаний").update(published=False)
        self.assertNotContains(self.client.get("/", secure=True), "RAG и базы знаний")
        with self.export() as archive:
            self.assertNotIn("RAG и базы знаний", archive.read("index.html").decode())
        Direction.objects.all().update(published=False)
        self.assertNotContains(self.client.get("/", secure=True), 'id="directions"')
        self.assertNotContains(self.client.get("/", secure=True), 'href="#directions"')

    def test_files(self):
        with TemporaryDirectory() as tmp, self.settings(MEDIA_ROOT=tmp):
            buf = BytesIO()
            Image.new("RGB", (20, 20)).save(buf, "PNG")
            picture = buf.getvalue()
            cv = (settings.DIST_ROOT / "Timofey-Grebnev-CV.pdf").read_bytes() + b"\n"
            self.edit(photo=SimpleUploadedFile("new.png", picture), pdf=SimpleUploadedFile("cv.pdf", cv))
            self.assertContains(self.client.get("/", secure=True), "timofey.png")
            self.assertEqual(self.client.get("/timofey.webp", secure=True).status_code, 404)
            self.assertEqual(b"".join(self.client.get("/timofey.png", secure=True).streaming_content), picture)
            with self.export() as archive:
                self.assertEqual(archive.read("timofey.png"), picture)
                self.assertEqual(archive.read("Timofey-Grebnev-CV.pdf"), cv)
                self.assertNotIn("timofey.webp", archive.namelist())
            self.edit(show_photo="")
            self.assertEqual(self.client.get("/timofey.png", secure=True).status_code, 404)
            with self.export() as archive:
                self.assertNotIn("timofey.png", archive.namelist())

    def test_access(self):
        self.client.logout()
        for path in ("/admin/", "/admin/export/", "/media/photos/picture.png"):
            self.assertEqual(self.client.get(path, secure=True).status_code, 302)
        user = get_user_model().objects.create(username="staff", is_staff=True)
        self.client.force_login(user)
        self.assertEqual(self.client.get("/admin/export/", secure=True).status_code, 403)

    def test_validation(self):
        with self.assertRaises(ValidationError):
            check_photo(SimpleUploadedFile("bad.png", b"<html>"))
        with self.assertRaises(ValidationError):
            check_pdf(SimpleUploadedFile("bad.pdf", b"no"))
        with self.assertRaises(ValidationError):
            ProjectLink(title="Test", project=Project.objects.first(), url="javascript:alert(1)").full_clean()
