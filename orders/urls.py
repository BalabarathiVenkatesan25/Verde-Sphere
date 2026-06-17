from django.urls import path
from .views import (
    CheckoutView,
    OrderListView,
    OrderDetailView,
    SellerOrderStatusUpdateView,
    CustomerOrderCancelView,
    SellerOrderListView,
    OrderInvoicePDFView
)

app_name = "orders"

urlpatterns = [
    path("checkout/", CheckoutView.as_view(), name="checkout"),
    path("", OrderListView.as_view(), name="order_list"),
    path("seller-orders/", SellerOrderListView.as_view(), name="seller_order_list"),
    path("<int:pk>/", OrderDetailView.as_view(), name="order_detail"),
    path(
    "seller-orders/<int:pk>/status/",
    SellerOrderStatusUpdateView.as_view(),
    name="update_order_status",
),
    path("<int:pk>/cancel/", CustomerOrderCancelView.as_view(), name="cancel_order"),
    path("<int:pk>/invoice/pdf/", OrderInvoicePDFView.as_view(), name="invoice_pdf"),
]