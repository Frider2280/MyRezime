from django.conf import settings
from whitenoise.middleware import WhiteNoiseMiddleware


class PortfolioAssets(WhiteNoiseMiddleware):
    # Only public build artefacts. Django handles the page and current uploads.
    def __init__(self, get_response):
        super().__init__(get_response)
        self.add_files(settings.DIST_ROOT / "assets", prefix="assets/")
        for name in ("knot.webp", "knot-sm.webp", "favicon.svg", "icons.svg", "Manrope-LICENSE.txt"):
            self.add_file_to_dictionary("/" + name, str(settings.DIST_ROOT / name))
