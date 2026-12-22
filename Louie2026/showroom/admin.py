from django.contrib import admin
from .models import MirrorSeries, MirrorProduct, Catalogue


@admin.register(MirrorSeries)
class MirrorSeriesAdmin(admin.ModelAdmin):
    list_display = ("name", "slug", "order")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(MirrorProduct)
class MirrorProductAdmin(admin.ModelAdmin):
    list_display = ("title", "sku", "series", "dimensions", "is_featured")
    list_filter = ("series", "is_featured")
    search_fields = ("title", "sku", "features")


@admin.register(Catalogue)
class CatalogueAdmin(admin.ModelAdmin):
    list_display = ("title", "updated_at")