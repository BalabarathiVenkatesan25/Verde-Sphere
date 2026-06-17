from django.conf import settings
from django.db import models
from products.models import Product


class Order(models.Model):
    order_status_choices = [
        ("pending", "Pending"),
        ("confirmed", "Confirmed"),
        ("shipped", "Shipped"),
        ("delivered", "Delivered"),
        ("cancelled", "Cancelled"),
    ]

    payment_status_choices = [
        ("pending", "Pending"),
        ("paid", "Paid"),
        ("failed", "Failed"),
        ("refunded", "Refunded"),
    ]

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    eco_points_earned = models.PositiveIntegerField(default=0)
    eco_points_reversed = models.BooleanField(default=False)
    order_status = models.CharField(
        max_length=20,
        choices=order_status_choices,
        default="confirmed",
    )

    payment_status = models.CharField(
        max_length=20,
        choices=payment_status_choices,
        default="paid",
    )

    ordered_at = models.DateTimeField(auto_now_add=True)

class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.PositiveIntegerField(default=1)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    ecoscore = models.FloatField()

    def total_price(self):
        return self.price * self.quantity