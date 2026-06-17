from django.urls import path
from .views import (
    WishlistListView,
    AddToWishlistView,
    RemoveFromWishlistView,
)

app_name = "wishlist"

urlpatterns = [
    path("", WishlistListView.as_view(), name="wishlist_list"),
    path("add/<int:product_id>/", AddToWishlistView.as_view(), name="add_to_wishlist"),
    path("remove/<int:pk>/", RemoveFromWishlistView.as_view(), name="remove_from_wishlist"),
]