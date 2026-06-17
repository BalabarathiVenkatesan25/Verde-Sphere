from django.contrib.auth.models import AbstractUser
from django.db import models


class CustomUser(AbstractUser):
    role_choices = [
        ("customer", "Customer"),
        ("seller", "Seller"),
    ]

    email = models.EmailField(unique=True)
    role = models.CharField(
        max_length=20,
        choices=role_choices,
        default="customer"
    )
    eco_points = models.PositiveIntegerField(default=0)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["username"]

    def __str__(self):
        return self.email