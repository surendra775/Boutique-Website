from django.contrib import admin

# Register your models here.
from .models import Category, Dress, DressColor, DressPhoto


class PhotoInline(admin.TabularInline):
    model = DressPhoto
    extra = 3


class ColorAdmin(admin.ModelAdmin):
    inlines = [PhotoInline]


admin.site.register(Dress)
admin.site.register(DressColor, ColorAdmin)
admin.site.register(Category)
