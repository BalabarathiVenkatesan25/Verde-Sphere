from django.db import models
from django.conf import settings

class Category(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class Product(models.Model):
    
    seller = models.ForeignKey(
    settings.AUTH_USER_MODEL,
    on_delete=models.CASCADE,
    related_name="products",
    null=True,
    blank=True
)
    name = models.CharField(max_length=150)
    category = models.ForeignKey(Category, on_delete=models.CASCADE, related_name="products")
    description = models.TextField(blank=True)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    image = models.ImageField(upload_to="products/", blank=True, null=True)

    carbon_footprint = models.FloatField(help_text="Carbon value 0-100")
    water_usage = models.FloatField(help_text="Water value 0-500")
    plastic_impact = models.FloatField(help_text="Plastic value 0-50")
    stock_quantity = models.PositiveIntegerField(default=0)
    ecoscore = models.FloatField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    

    def is_in_stock(self):
        return self.stock_quantity > 0

    def calculate_ecoscore(self):
        carbon_norm = self.carbon_footprint / 100
        water_norm = self.water_usage / 500
        plastic_norm = self.plastic_impact / 50

        score = (
            0.4 * (1 - carbon_norm)
            + 0.35 * (1 - water_norm)
            + 0.25 * (1 - plastic_norm)
        )

        return round(score * 100, 2)

    def eco_badge(self):
        if self.ecoscore >= 90:
            return "🌱 Platinum Eco Product"
        elif self.ecoscore >= 75:
            return "🥇 Gold Eco Product"
        elif self.ecoscore >= 50:
            return "🥈 Silver Eco Product"
        return "⚠️ Low Eco Product"

    def save(self, *args, **kwargs):
        self.ecoscore = self.calculate_ecoscore()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.name