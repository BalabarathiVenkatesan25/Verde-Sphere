from django.contrib import admin
from .models import Order, OrderItem


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = [
        "id",
        "user",
        "total_amount",
        "eco_points_earned",
        "order_status",
        "payment_status",
        "ordered_at",
        "eco_points_reversed",
    ]

    list_filter = ["order_status", "payment_status", "ordered_at"]
    inlines = [OrderItemInline]