from django.urls import path
from .views import AddReviewView

app_name = "reviews"

urlpatterns = [
    path("add/<int:product_id>/", AddReviewView.as_view(), name="add_review"),
]