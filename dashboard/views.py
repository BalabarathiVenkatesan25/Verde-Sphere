from django.contrib.auth.mixins import LoginRequiredMixin
from django.views.generic import TemplateView
from django.db.models import Avg, Sum

from orders.models import Order, OrderItem
from products.models import Product
from recommendations.utils import get_recommended_products
from django.db.models import Sum
from accounts.mixins import SellerRequiredMixin
from orders.models import OrderItem


class SellerDashboardView(SellerRequiredMixin, TemplateView):
    template_name = "dashboard/seller_dashboard.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)

        if self.request.user.is_staff:
            products = Product.objects.filter(is_active=True)
            order_items = OrderItem.objects.select_related("order", "product")
        else:
            products = Product.objects.filter(
                seller=self.request.user,
                is_active=True
            )
            order_items = OrderItem.objects.filter(
                product__seller=self.request.user
            ).select_related("order", "product")

        context["total_products"] = products.count()
        context["total_orders"] = order_items.count()
        context["total_revenue"] = sum(
            item.total_price() for item in order_items
        )
        context["low_stock_count"] = products.filter(
            stock_quantity__lte=5
        ).count()

        context["recent_orders"] = order_items.order_by(
            "-order__ordered_at"
        )[:5]

        return context

class DashboardView(LoginRequiredMixin, TemplateView):
    template_name = "dashboard/dashboard.html"

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)

        orders = Order.objects.filter(user=self.request.user)

        order_items = OrderItem.objects.filter(
            order__user=self.request.user
        ).select_related("product")

        context["total_eco_points"] = self.request.user.eco_points
        context["total_orders"] = orders.count()
        context["total_spent"] = orders.aggregate(
            total=Sum("total_amount")
        )["total"] or 0

        context["average_ecoscore"] = order_items.aggregate(
            avg=Avg("ecoscore")
        )["avg"] or 0

        context["eco_products"] = Product.objects.filter(
            is_active=True,
            stock_quantity__gt=0
        ).order_by("-ecoscore")[:5]

        context["recommended_products"] = get_recommended_products(
            self.request.user
        )

        context["chart_labels"] = [
            "Eco Points",
            "Orders",
            "Avg EcoScore",
        ]

        context["chart_data"] = [
            self.request.user.eco_points,
            orders.count(),
            round(context["average_ecoscore"], 2),
        ]

        return context