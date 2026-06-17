from django.contrib.auth.mixins import LoginRequiredMixin, UserPassesTestMixin
from django.urls import reverse_lazy
from django.views.generic import ListView, DetailView, CreateView, UpdateView, DeleteView
from .models import Product, Category
from .forms import ProductForm, CategoryForm

from .models import Product
from .forms import ProductForm
from django.db.models import Avg
from reviews.forms import ReviewForm
from recommendations.utils import get_recommended_products
from django.shortcuts import redirect
from django.views import View
from django.shortcuts import get_object_or_404, redirect
from django.contrib import messages
from accounts.mixins import SellerRequiredMixin

class StaffRequiredMixin(LoginRequiredMixin, UserPassesTestMixin):
    def test_func(self):
        return self.request.user.is_staff


class ProductListView(ListView):
    model = Product
    template_name = "products/product_list.html"
    context_object_name = "products"

    def get_queryset(self):
        queryset = Product.objects.filter(
            is_active=True
        ).select_related("category").order_by("-ecoscore")
        search = self.request.GET.get("search")
        category = self.request.GET.get("category")
        min_price = self.request.GET.get("min_price")
        max_price = self.request.GET.get("max_price")
        min_ecoscore = self.request.GET.get("min_ecoscore")

        if search:
            queryset = queryset.filter(name__icontains=search)

        if category:
            queryset = queryset.filter(category_id=category)

        if min_price:
            queryset = queryset.filter(price__gte=min_price)

        if max_price:
            queryset = queryset.filter(price__lte=max_price)

        if min_ecoscore:
            queryset = queryset.filter(ecoscore__gte=min_ecoscore)

        return queryset

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)

        context["categories"] = Category.objects.all()

        if self.request.user.is_authenticated:
            context["recommended_products"] = get_recommended_products(
                self.request.user,
                limit=4
            )
        else:
            context["recommended_products"] = []

        return context

class ProductDetailView(DetailView):
    model = Product
    template_name = "products/product_detail.html"
    context_object_name = "product"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)

        product = self.object

        context["reviews"] = product.reviews.select_related("user").order_by("-created_at")
        context["average_rating"] = product.reviews.aggregate(
            avg_rating=Avg("rating")
        )["avg_rating"]
        context["review_form"] = ReviewForm()

        return context


class ProductCreateView(SellerRequiredMixin, CreateView):
    model = Product
    form_class = ProductForm
    template_name = "products/product_form.html"
    success_url = reverse_lazy("products:product_list")

    def form_valid(self, form):
        form.instance.seller = self.request.user
        return super().form_valid(form)

class ProductUpdateView(SellerRequiredMixin, UpdateView):
    model = Product
    form_class = ProductForm
    template_name = "products/product_form.html"
    success_url = reverse_lazy("products:product_list")

    def get_queryset(self):
        queryset = Product.objects.all()

        if self.request.user.is_staff:
            return queryset

        return queryset.filter(seller=self.request.user)

class ProductDeleteView(SellerRequiredMixin, DeleteView):
    model = Product
    template_name = "products/product_confirm_delete.html"
    success_url = reverse_lazy("products:product_list")

    def get_queryset(self):
        queryset = Product.objects.all()

        if self.request.user.is_staff:
            return queryset

        return queryset.filter(seller=self.request.user)

    def post(self, request, *args, **kwargs):
        product = self.get_object()
        product.is_active = False
        product.save()

        messages.success(request, "Product deleted successfully.")
        return redirect(self.success_url)
    
class CategoryListView(SellerRequiredMixin, ListView):
    model = Category
    template_name = "products/category_list.html"
    context_object_name = "categories"


class CategoryCreateView(SellerRequiredMixin, CreateView):
    model = Category
    form_class = CategoryForm
    template_name = "products/category_form.html"
    success_url = reverse_lazy("products:category_list")


class CategoryUpdateView(SellerRequiredMixin, UpdateView):
    model = Category
    form_class = CategoryForm
    template_name = "products/category_form.html"
    success_url = reverse_lazy("products:category_list")


class CategoryDeleteView(SellerRequiredMixin, DeleteView):
    model = Category
    template_name = "products/category_confirm_delete.html"
    success_url = reverse_lazy("products:category_list")
    
class DeletedProductListView(SellerRequiredMixin, ListView):
    model = Product
    template_name = "products/deleted_product_list.html"
    context_object_name = "products"

    def get_queryset(self):
        return Product.objects.filter(
            is_active=False
        ).select_related("category").order_by("-created_at")


class RestoreProductView(SellerRequiredMixin, View):
    def post(self, request, pk):
        product = get_object_or_404(Product, pk=pk, is_active=False)
        product.is_active = True
        product.save()

        messages.success(request, "Product restored successfully.")
        return redirect("products:deleted_product_list")
    
class LowStockProductListView(SellerRequiredMixin, ListView):
    model = Product
    template_name = "products/low_stock_product_list.html"
    context_object_name = "products"

    def get_queryset(self):
        return Product.objects.filter(
            is_active=True,
            stock_quantity__lte=5
        ).select_related("category").order_by("stock_quantity")
        
class MyProductListView(SellerRequiredMixin, ListView):
    model = Product
    template_name = "products/my_product_list.html"
    context_object_name = "products"

    def get_queryset(self):
        if self.request.user.is_staff:
            return Product.objects.filter(is_active=True).select_related("category", "seller")

        return Product.objects.filter(
            seller=self.request.user,
            is_active=True
        ).select_related("category", "seller")