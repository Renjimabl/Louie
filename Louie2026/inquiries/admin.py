from django.contrib import admin
from .models import ClientInquiry


@admin.register(ClientInquiry)
class ClientInquiryAdmin(admin.ModelAdmin):
    list_display = ("full_name", "phone", "client_type", "interested_series", "custom_sketch", "created_at")
    list_filter = ("client_type", "created_at")
    search_fields = ("full_name", "phone", "email", "interested_series")