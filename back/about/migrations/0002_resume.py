import json
from pathlib import Path
from django.db import migrations


def populate(apps, schema_editor):
    def records(name):
        return apps.get_model("about", name).objects.using(schema_editor.connection.alias)

    data = json.loads((Path(__file__).resolve().parents[1] / "initial.json").read_text(encoding="utf-8"))
    fields = {k: v for k, v in data["profile"].items() if k not in ("photo", "pdf")}
    records("Profile").create(pk=1, **fields)
    for group in ("core", "tools"):
        for i, title in enumerate(data[group], start=1):
            records("Skill").create(position=i*10, group=group, title=title)
    for i, job in enumerate(data["experience"], start=1):
        records("Experience").create(position=i*10, **job)
    for i, project in enumerate(data["projects"], start=1):
        links = project.pop("links", [])
        project["tags"] = ", ".join(project["tags"])
        project["work"] = "\n".join(project["work"])
        row = records("Project").create(position=i*10, style=project.pop("id"), **project)
        for link in links:
            records("ProjectLink").create(project=row, **link)


class Migration(migrations.Migration):
    dependencies = [("about", "0001_initial")]
    operations = [migrations.RunPython(populate)]
