"""One local Django instance. Production uses a separate environment and Gunicorn."""
import os
from pathlib import Path
import secrets
import subprocess
import sys
import venv


def main():
    if sys.version_info < (3, 12):
        sys.exit("Установите Python 3.12 или новее.")
    root = Path(__file__).resolve().parent
    os.chdir(root / "back")
    env = root / ".venv"
    python = env / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
    if not python.is_file():
        venv.create(env, with_pip=True)
    req = Path("requirements.txt")
    marker = env / ".resume-dependencies"
    if not marker.exists() or marker.read_bytes() != req.read_bytes():
        subprocess.run([python, "-m", "pip", "install", "-r", req], check=True)
        marker.write_bytes(req.read_bytes())
    config = Path(".env")
    if not config.exists():
        text = Path(".env.example").read_text(encoding="utf-8")
        with config.open("x", encoding="utf-8") as file:
            file.write(text + "\nDJANGO_SECRET_KEY=" + secrets.token_urlsafe(64) + "\n")

    def manage(*args, **kwargs):
        return subprocess.run([python, "manage.py", *args], check=True, **kwargs)

    manage("shell", "-c", "import sys; from django.conf import settings; "
           "settings.DEBUG and settings.ENABLE_ADMIN or sys.exit('Local only: check DJANGO_DEBUG and DJANGO_ADMIN')")
    manage("migrate", "--noinput")
    manage("collectstatic", "--noinput", "--verbosity", "0")
    result = manage("shell", "-c", "from django.contrib.auth import get_user_model; "
                    "print(get_user_model().objects.filter(is_superuser=True, is_active=True).exists())",
                    stdout=subprocess.PIPE)
    if result.stdout.strip().endswith(b"False"):
        manage("createsuperuser")
    print("Сайт  http://127.0.0.1:8000/\nАдминка  http://127.0.0.1:8000/admin/", flush=True)
    manage("runserver", "127.0.0.1:8000", "--noreload")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        pass
    except subprocess.CalledProcessError as error:
        sys.exit(error.returncode)
