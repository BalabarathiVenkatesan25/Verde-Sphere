from django.urls import path
from .views import (
    CartListView,
    AddToCartView,
    RemoveCartItemView,
    UpdateCartQuantityView,
)

app_name = "cart"

urlpatterns = [
    path("", CartListView.as_view(), name="cart_list"),
    path("add/<int:product_id>/", AddToCartView.as_view(), name="add_to_cart"),
    path("remove/<int:pk>/", RemoveCartItemView.as_view(), name="remove_item"),
    path("update/<int:pk>/", UpdateCartQuantityView.as_view(), name="update_quantity"),
]