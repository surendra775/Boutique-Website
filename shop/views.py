from django.shortcuts import render

from .models import Category, Dress


def dress_data(dress):
    """Turns one dress from the database into a simple dictionary for the JavaScript."""
    colors = [
        {
            "name": color.name,
            "hex": color.hex_code,
            "photos": [photo.image.url for photo in color.photos.all()],
        }
        for color in dress.colors.all()
    ]
    return {"name": dress.name, "price": dress.price, "colors": colors}


def home(request):
    dresses = []
    for dress in Dress.objects.prefetch_related("colors__photos"):
        data = dress_data(dress)
        if data["colors"]:
            dresses.append(data)
    return render(request, "shop/index.html", {"dresses": dresses})


def catalog(request):
    sections = []
    for category in Category.objects.all():
        dresses = [dress_data(
            d) for d in category.dresses.prefetch_related("colors__photos")]
        dresses = [d for d in dresses if d["colors"]]
        if dresses:
            sections.append(
                {"id": category.id, "name": category.name, "dresses": dresses})

    # Dresses that have no section yet go into "Other"
    others = [
        dress_data(d)
        for d in Dress.objects.filter(category__isnull=True).prefetch_related("colors__photos")
    ]
    others = [d for d in others if d["colors"]]
    if others:
        sections.append({"id": "other", "name": "Other", "dresses": others})

    return render(request, "shop/catalog.html", {"sections": sections})
