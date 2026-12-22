from django.db import models


class MirrorSeries(models.Model):
    name = models.CharField(max_length=120)          # e.g., Series 01 - Premium
    slug = models.SlugField(unique=True)
    tagline = models.CharField(max_length=200)
    description = models.TextField()
    featured_image = models.ImageField(upload_to="series/", blank=True, null=True)
    order = models.PositiveIntegerField(default=1)

    class Meta:
        ordering = ["order", "name"]

    def __str__(self):
        return self.name


class MirrorProduct(models.Model):
    series = models.ForeignKey(MirrorSeries, on_delete=models.CASCADE, related_name="products")
    title = models.CharField(max_length=150)
    sku = models.CharField(max_length=60, unique=True)
    dimensions = models.CharField(max_length=100, blank=True)     # e.g., 900 x 600 mm
    lighting_specs = models.CharField(max_length=150, blank=True) # e.g., 3000K-6000K Touch Dimmer
    features = models.CharField(max_length=200, blank=True)       # e.g., Anti-fog, Copper-free glass
    summary = models.TextField(blank=True)
    image = models.ImageField(upload_to="mirrors/", blank=True, null=True)
    is_featured = models.BooleanField(default=False)

    def __str__(self):
        return f"{self.title} ({self.sku})"


class Catalogue(models.Model):
    title = models.CharField(max_length=150)
    pdf_file = models.FileField(upload_to="catalogues/")
    updated_at = models.DateField(auto_now=True)

    def __str__(self):
        return self.title