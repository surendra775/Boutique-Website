from django.shortcuts import render

from .models import Dress


def home(request):
    dresses = []
    for dress in Dress.objects.prefetch_related("colors__photos"):
        colors = [
            {
                "name": color.name,
                "hex": color.hex_code,
                "photos": [photo.image.url for photo in color.photos.all()],
            }
            for color in dress.colors.all()
        ]
        if colors:
            dresses.append(
                {"name": dress.name, "price": dress.price, "colors": colors})
    return render(request, "shop/index.html", {"dresses": dresses})
