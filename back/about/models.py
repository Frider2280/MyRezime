from django.core.exceptions import ValidationError
from django.core.validators import RegexValidator, URLValidator
from django.db import models
from PIL import Image

https = URLValidator(schemes=["https"])
FORMATS = {"WEBP": "webp", "JPEG": "jpg", "PNG": "png"}


def check_photo(file):
    if file.size > 5 * 1024**2:
        raise ValidationError("Загрузите фотографию до 5 МБ.")
    try:
        file.seek(0)
        with Image.open(file) as image:
            if image.format not in FORMATS or image.width * image.height > 16000000:
                raise ValidationError("Нужен JPEG, PNG или WebP до 16 мегапикселей.")
            image.verify()
    except (OSError, Image.DecompressionBombError) as err:
        raise ValidationError("Не удалось прочитать фотографию.") from err
    finally:
        file.seek(0)


def check_pdf(file):
    file.seek(0)
    header = file.read(5)
    file.seek(0)
    if header != b"%PDF-" or file.size > 10 * 1024**2:
        raise ValidationError("Выберите PDF до 10 МБ.")


class Profile(models.Model):
    name = models.CharField("Имя", max_length=50)
    surname = models.CharField("Фамилия", max_length=60)
    role = models.CharField("Специализация", max_length=150)
    available = models.BooleanField("Открыт к предложениям", default=True)
    intro = models.TextField("Краткое описание")
    photo = models.ImageField("Заменить фото", upload_to="photos/", blank=True,
                              validators=[check_photo], help_text="JPEG, PNG или WebP. Очистка вернёт исходный портрет.")
    show_photo = models.BooleanField("Показывать фото", default=True)
    pdf = models.FileField("Заменить резюме", upload_to="cv/", blank=True,
                           validators=[check_pdf], help_text="Отдельный PDF до 10 МБ. Очистка вернёт исходное резюме.")
    about = models.TextField("Обо мне")
    interests = models.TextField("Профессиональные интересы")
    goal = models.TextField("Цели")
    city = models.CharField("Город", max_length=80)
    location = models.CharField("Формат работы", max_length=130)
    telegram = models.CharField("Telegram без @", max_length=32,
                                validators=[RegexValidator(r"^[A-Za-z0-9_]+$", "Введите имя без @ и ссылки.")])
    email = models.EmailField("Почта")
    github = models.URLField("GitHub", blank=True, validators=[https])
    hh = models.URLField("Резюме на hh.ru", max_length=500, validators=[https])
    university = models.CharField("Учебное заведение", max_length=200)
    degree = models.CharField("Направление", max_length=180)
    faculty = models.CharField("Институт, степень и год", max_length=200)

    class Meta:
        verbose_name = "профиль"
        verbose_name_plural = "Профиль и контакты"
        constraints = [models.CheckConstraint(condition=models.Q(pk=1), name="one_profile")]

    def __str__(self):
        return f"{self.name} {self.surname}"


class Entry(models.Model):
    position = models.PositiveIntegerField("Порядок", default=100)
    published = models.BooleanField("На сайте", default=True)
    title = models.CharField("Название", max_length=160)

    class Meta:
        abstract = True
        ordering = ["position", "pk"]

    def __str__(self):
        return self.title


class Skill(Entry):
    group = models.CharField("Раздел", max_length=10,
                             choices=[("core", "Основной стек"), ("tools", "AI и инструменты")])

    class Meta(Entry.Meta):
        verbose_name = "технология"
        verbose_name_plural = "Стек"


class Experience(Entry):
    area = models.CharField("Компания и период", max_length=200, blank=True)
    body = models.TextField("Описание")
    extra = models.TextField("Дополнительный абзац", blank=True)

    class Meta(Entry.Meta):
        verbose_name = "место работы"
        verbose_name_plural = "Опыт работы"


class Direction(Entry):
    icon = models.CharField("Иллюстрация", max_length=12, default="code", choices=[
        ("messages", "Диалог"), ("database", "Данные"), ("layout", "Интерфейс"), ("code", "Код")])
    summary = models.TextField("Описание направления")
    tags = models.CharField("Технологии через запятую", max_length=300)

    class Meta(Entry.Meta):
        verbose_name = "направление разработки"
        verbose_name_plural = "Направления разработки"


class Project(Entry):
    style = models.CharField("Иллюстрация", max_length=12, default="code", choices=[
        ("chat", "Чат приёмной комиссии"), ("services", "Заявка на разработку"),
        ("panel", "Панель управления"), ("reviews", "Анализ отзывов"), ("code", "Код")])
    summary = models.TextField("Описание на карточке")
    tags = models.CharField("Технологии через запятую", max_length=300)
    task = models.TextField("Задача")
    work = models.TextField("Что я сделал", help_text="Каждый пункт с новой строки.")

    class Meta(Entry.Meta):
        verbose_name = "проект"
        verbose_name_plural = "Проекты"


class ProjectLink(models.Model):
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name="links")
    title = models.CharField("Подпись", max_length=60)
    url = models.URLField("Сайт или репозиторий", max_length=500, validators=[https])

    class Meta:
        ordering = ["pk"]
        verbose_name = "ссылка"
        verbose_name_plural = "Ссылки на проект"

    def __str__(self):
        return self.title
