from django.conf import settings
from django.contrib import admin
from django.urls import path, re_path

from about import views

urlpatterns = [
    path("", views.resume, name="resume"),
    path("index.html", views.resume),
    path("health/", views.health, name="health"),
    re_path(r"^(?P<name>timofey\.(?:webp|jpg|png)|Timofey-Grebnev-CV\.pdf)$", views.public_file),
]
if settings.ENABLE_ADMIN:
    urlpatterns += [
        path("admin/export/", admin.site.admin_view(views.export_site), name="export_site"),
        path("media/<path:name>", admin.site.admin_view(views.admin_file)),
        path("admin/", admin.site.urls),
    ]
