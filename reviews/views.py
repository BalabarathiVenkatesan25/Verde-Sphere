from django.contrib.auth.mixins import LoginRequiredMixin
from django.shortcuts import get_object_or_404, redirect
from django.views import View

from products.models import Product
from .forms import ReviewForm
from .models import Review
from django.contrib import messages


class AddReviewView(LoginRequiredMixin, View):
    def post(self, request, product_id):
        product = get_object_or_404(Product, id=product_id)

        form = ReviewForm(request.POST)

        if form.is_valid():
            Review.objects.update_or_create(
                user=request.user,
                product=product,
                defaults={
                    "rating": form.cleaned_data["rating"],
                    "comment": form.cleaned_data["comment"],
                }
            )

        messages.success(request, "Review submitted successfully.")

        return redirect("products:product_detail", pk=product.id)