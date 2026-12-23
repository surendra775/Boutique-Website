from django.db import models

# Create your models here.


class Dress(models.Model):
    name = models.CharField(max_length=100)
    price = models.PositiveIntegerField()

    def __str__(self):
        return self.name


class DressColor(models.Model):
    dress = models.ForeignKey(
        Dress, on_delete=models.CASCADE, related_name="colors")
    name = models.CharField(max_length=50)
    hex_code = models.CharField(max_length=7, help_text="Example: #e75480")

    def __str__(self):
        return f"{self.dress.name} - {self.name}"


class DressPhoto(models.Model):
    color = models.ForeignKey(
        DressColor, on_delete=models.CASCADE, related_name="photos")
    image = models.ImageField(upload_to="dresses/")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order"]
