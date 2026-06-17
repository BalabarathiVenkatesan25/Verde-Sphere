from django.contrib import admin
from .models import Category, Product


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ["id", "name"]


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = [
    "name",
    "seller",
    "category",
    "price",
    "stock_quantity",
    "ecoscore",
    "is_active",
]
    list_filter = ["category", "is_active"]
    search_fields = ["name", "category__name"]
    readonly_fields = ["ecoscore"]