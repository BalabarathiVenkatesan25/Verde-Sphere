from django.contrib.auth.mixins import LoginRequiredMixin
from django.shortcuts import get_object_or_404, redirect
from django.views import View
from django.views.generic import ListView

from products.models import Product
from .models import Wishlist
from django.contrib import messages


class WishlistListView(LoginRequiredMixin, ListView):
    model = Wishlist
    template_name = "wishlist/wishlist_list.html"
    context_object_name = "wishlist_items"

    def get_queryset(self):
        return Wishlist.objects.filter(
            user=self.request.user
        ).select_related("product", "product__category")


class AddToWishlistView(LoginRequiredMixin, View):
    def post(self, request, product_id):
        product = get_object_or_404(Product, id=product_id)

        Wishlist.objects.get_or_create(
            user=request.user,
            product=product
        )
        messages.success(request, "Product added to wishlist.")

        return redirect(request.META.get("HTTP_REFERER", "products:product_list"))


class RemoveFromWishlistView(LoginRequiredMixin, View):
    def post(self, request, pk):
        wishlist_item = get_object_or_404(
            Wishlist,
            pk=pk,
            user=request.user
        )

        wishlist_item.delete()
        
        messages.success(request, "Product removed from wishlist.")

        return redirect("wishlist:wishlist_list")