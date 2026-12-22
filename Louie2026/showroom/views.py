from django.contrib import messages
from django.shortcuts import render, redirect
from .models import MirrorSeries, MirrorProduct, Catalogue
from inquiries.models import ClientInquiry


def home(request):
    series_list = MirrorSeries.objects.all()
    featured_products = (
        MirrorProduct.objects.select_related("series")
        .filter(is_featured=True)[:6]
    )
    latest_catalogue = Catalogue.objects.order_by("-updated_at").first()
    return render(
        request,
        "showroom/home.html",
        {
            "series_list": series_list,
            "featured_products": featured_products,
            "latest_catalogue": latest_catalogue,
        },
    )


def products(request):
    selected_series = request.GET.get("series", "")
    series_list = MirrorSeries.objects.all()
    active_series = series_list.filter(slug=selected_series).first() if selected_series else None
    product_list = MirrorProduct.objects.select_related("series").all()

    if selected_series:
        product_list = product_list.filter(series__slug=selected_series)

    latest_catalogue = Catalogue.objects.order_by("-updated_at").first()
    return render(
        request,
        "showroom/products.html",
        {
            "series_list": series_list,
            "active_series": active_series,
            "products": product_list,
            "selected_series": selected_series,
            "latest_catalogue": latest_catalogue,
        },
    )


def contact(request):
    if request.method == "POST":
        full_name = request.POST.get("full_name", "").strip()
        phone = request.POST.get("phone", "").strip()
        email = request.POST.get("email", "").strip()
        client_type = request.POST.get("client_type", "homeowner")
        interested_series = request.POST.get("interested_series", "").strip()
        message = request.POST.get("message", "").strip()

        if full_name and phone and message:
            ClientInquiry.objects.create(
                full_name=full_name,
                phone=phone,
                email=email,
                client_type=client_type,
                interested_series=interested_series,
                message=message,
            )
            messages.success(request, "Thank you! Your inquiry has been received.")
            return redirect("showroom:contact")
        messages.error(request, "Please fill in your name, phone number, and message.")

    series_list = MirrorSeries.objects.all()
    return render(
        request,
        "showroom/contact.html",
        {
            "series_list": series_list,
            "prefill_series": request.GET.get("series", "").strip(),
            "prefill_spec": request.GET.get("spec", "").strip(),
        },
    )