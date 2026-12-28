from django.contrib import admin
from .models import Direction, Experience, Profile, Project, ProjectLink, Skill

admin.site.site_header = "Сайт Тимофея Гребнева"
admin.site.site_title = "Резюме"
admin.site.index_title = "Управление сайтом"


@admin.register(Profile)
class ProfileAdmin(admin.ModelAdmin):
    change_list_template = "about/profile_list.html"
    list_display = ("__str__", "role", "available")
    fieldsets = (
        ("Первый экран", {"fields": (("name", "surname"), "role", "intro", "available", "pdf")}),
        ("Обо мне", {"fields": ("show_photo", "photo", "about", "interests", "goal")}),
        ("Контакты", {"fields": ("city", "location", "telegram", "email", "github", "hh")}),
        ("Образование", {"fields": ("university", "degree", "faculty")}),
    )

    def has_add_permission(self, request):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


class OrderedAdmin(admin.ModelAdmin):
    list_display = ("title", "position", "published")
    list_editable = ("position", "published")
    list_filter = ("published",)
    search_fields = ("title",)


class LinkInline(admin.TabularInline):
    model = ProjectLink
    extra = 1


@admin.register(Project)
class ProjectAdmin(OrderedAdmin):
    inlines = [LinkInline]


@admin.register(Skill)
class SkillAdmin(OrderedAdmin):
    list_display = ("title", "group", "position", "published")
    list_filter = ("group", "published")
    ordering = ("group", "position", "pk")


admin.site.register(Experience, OrderedAdmin)
admin.site.register(Direction, OrderedAdmin)
