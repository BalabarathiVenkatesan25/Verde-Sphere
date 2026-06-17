from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings

from accounts.models import CustomUser
from .models import Product


@shared_task
def send_low_stock_alerts():
    sellers = CustomUser.objects.filter(role="seller")

    for seller in sellers:
        low_stock_products = Product.objects.filter(
            seller=seller,
            is_active=True,
            stock_quantity__lte=5,
        )

        if not low_stock_products.exists():
            continue

        product_lines = []

        for product in low_stock_products:
            product_lines.append(
                f"{product.name} - Stock: {product.stock_quantity}"
            )

        message = f"""
Hi {seller.username},

The following products are low in stock:

{chr(10).join(product_lines)}

Please update your stock soon.

Regards,
Verde Sphere
"""

        send_mail(
            "Low Stock Alert - Verde Sphere",
            message,
            settings.DEFAULT_FROM_EMAIL,
            [seller.email],
            fail_silently=False,
        )

    return "Low stock alerts sent"