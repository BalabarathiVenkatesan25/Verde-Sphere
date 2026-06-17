from django.urls import path
from .views import (
    ProductListView,
    ProductDetailView,
    ProductCreateView,
    ProductUpdateView,
    ProductDeleteView,
    CategoryListView,
    CategoryCreateView,
    CategoryUpdateView,
    CategoryDeleteView,
    DeletedProductListView,
    RestoreProductView,
    LowStockProductListView,
    MyProductListView,
)

app_name = "products"

urlpatterns = [
    path("", ProductListView.as_view(), name="product_list"),
    path("products/add/", ProductCreateView.as_view(), name="product_create"),
    path("products/<int:pk>/", ProductDetailView.as_view(), name="product_detail"),
    path("products/<int:pk>/edit/", ProductUpdateView.as_view(), name="product_update"),
    path("products/<int:pk>/delete/", ProductDeleteView.as_view(), name="product_delete"),
    path("categories/", CategoryListView.as_view(), name="category_list"),
path("categories/add/", CategoryCreateView.as_view(), name="category_create"),
path("categories/<int:pk>/edit/", CategoryUpdateView.as_view(), name="category_update"),
path("categories/<int:pk>/delete/", CategoryDeleteView.as_view(), name="category_delete"),
path("products/deleted/", DeletedProductListView.as_view(), name="deleted_product_list"),
path("products/<int:pk>/restore/", RestoreProductView.as_view(), name="restore_product"),
path("products/low-stock/", LowStockProductListView.as_view(), name="low_stock_product_list"),
path("products/my-products/", MyProductListView.as_view(), name="my_product_list"),
]