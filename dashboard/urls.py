from django.urls import path
from .views import DashboardView, SellerDashboardView

app_name = "dashboard"

urlpatterns = [
    path("", DashboardView.as_view(), name="dashboard"),
    path("seller/", SellerDashboardView.as_view(), name="seller_dashboard"),
]