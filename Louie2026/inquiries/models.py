from django.db import models


class ClientInquiry(models.Model):
    CLIENT_TYPES = [
        ("homeowner", "Homeowner"),
        ("designer", "Interior Designer / Architect"),
        ("builder", "Builder / Commercial Project"),
    ]

    full_name = models.CharField(max_length=120)
    phone = models.CharField(max_length=30)
    email = models.EmailField(blank=True)
    client_type = models.CharField(max_length=20, choices=CLIENT_TYPES, default="homeowner")
    interested_series = models.CharField(max_length=120, blank=True)
    message = models.TextField()
    custom_sketch = models.ImageField(upload_to="sketches/", blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.full_name} - {self.get_client_type_display()}"