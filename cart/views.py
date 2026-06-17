from django.contrib.auth.mixins import LoginRequiredMixin
from django.shortcuts import get_object_or_404, redirect
from django.views import View
from django.views.generic import ListView
from django.contrib import messages
from products.models import Product
from .models import CartItem


class CartListView(LoginRequiredMixin, ListView):
    model = CartItem
    template_name = "cart/cart_list.html"
    context_object_name = "cart_items"

    def get_queryset(self):
        return CartItem.objects.filter(
            user=self.request.user
        ).select_related("product")

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        cart_items = context["cart_items"]

        context["total_amount"] = sum(
            item.total_price() for item in cart_items
        )

        return context


class AddToCartView(LoginRequiredMixin, View):
    def post(self, request, product_id):
        product = get_object_or_404(Product, id=product_id, is_active=True)

        if product.stock_quantity <= 0:
            messages.error(request, "Product is out of stock.")
            return redirect("products:product_list")

        cart_item, created = CartItem.objects.get_or_create(
            user=request.user,
            product=product
        )

        if not created:
            if cart_item.quantity >= product.stock_quantity:
                messages.error(request, "No more stock available.")
                return redirect("cart:cart_list")

            cart_item.quantity += 1
            cart_item.save()
            messages.success(request, "Product quantity updated in cart.")
        else:
            messages.success(request, "Product added to cart.")

        return redirect("cart:cart_list")

class RemoveCartItemView(LoginRequiredMixin, View):
    def post(self, request, pk):
        cart_item = get_object_or_404(
            CartItem,
            pk=pk,
            user=request.user
        )
        cart_item.delete()
        return redirect("cart:cart_list")


class UpdateCartQuantityView(LoginRequiredMixin, View):
    def post(self, request, pk):
        cart_item = get_object_or_404(
            CartItem,
            pk=pk,
            user=request.user
        )

        quantity = int(request.POST.get("quantity", 1))

        if quantity <= 0:
            cart_item.delete()
            messages.success(request, "Product removed from cart.")
            return redirect("cart:cart_list")

        if quantity > cart_item.product.stock_quantity:
            messages.error(request, "Requested quantity is more than available stock.")
            return redirect("cart:cart_list")

        cart_item.quantity = quantity
        cart_item.save()

        messages.success(request, "Cart quantity updated.")
        return redirect("cart:cart_list")