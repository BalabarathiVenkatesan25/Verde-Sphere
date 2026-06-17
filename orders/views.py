from django.conf import settings
from django.contrib import messages
from django.contrib.auth.mixins import LoginRequiredMixin
from django.core.mail import send_mail
from django.http import HttpResponse
from django.shortcuts import get_object_or_404, redirect
from django.urls import reverse_lazy
from django.views import View
from django.views.generic import DetailView, ListView, UpdateView
from reportlab.pdfgen import canvas

from accounts.mixins import SellerRequiredMixin
from cart.models import CartItem
from .forms import OrderStatusForm
from .models import Order, OrderItem


def safe_send_mail(subject, message, recipient_email):
    try:
        send_mail(
            subject,
            message,
            settings.DEFAULT_FROM_EMAIL,
            [recipient_email],
            fail_silently=False,
        )
    except Exception as e:
        print("Email Error:", e)


class CheckoutView(LoginRequiredMixin, View):
    def post(self, request):
        cart_items = CartItem.objects.filter(
            user=request.user
        ).select_related("product")

        if not cart_items.exists():
            return redirect("cart:cart_list")

        for item in cart_items:
            if item.quantity > item.product.stock_quantity:
                messages.error(
                    request,
                    f"{item.product.name} has only {item.product.stock_quantity} stock available."
                )
                return redirect("cart:cart_list")

        total_amount = sum(item.total_price() for item in cart_items)

        eco_points = sum(
            int(0.5 * item.product.ecoscore * item.quantity)
            for item in cart_items
        )

        order = Order.objects.create(
            user=request.user,
            total_amount=total_amount,
            eco_points_earned=eco_points,
            order_status="confirmed",
            payment_status="paid",
        )

        for item in cart_items:
            OrderItem.objects.create(
                order=order,
                product=item.product,
                quantity=item.quantity,
                price=item.product.price,
                ecoscore=item.product.ecoscore,
            )

            item.product.stock_quantity -= item.quantity
            item.product.save()

        request.user.eco_points += eco_points
        request.user.save()

        subject = f"Order Confirmation - Order #{order.id}"

        message = f"""
Hi {request.user.username},

Your order has been placed successfully.

Order ID: {order.id}
Total Amount: ₹{total_amount}
Eco Points Earned: {eco_points}

Thank you for choosing eco-friendly products.

Regards,
Verde Sphere
"""

        safe_send_mail(subject, message, request.user.email)

        cart_items.delete()

        messages.success(request, "Order placed successfully. Eco points added.")
        return redirect("orders:order_list")


class OrderListView(LoginRequiredMixin, ListView):
    model = Order
    template_name = "orders/order_list.html"
    context_object_name = "orders"

    def get_queryset(self):
        return Order.objects.filter(
            user=self.request.user
        ).order_by("-ordered_at")


class OrderDetailView(LoginRequiredMixin, DetailView):
    model = Order
    template_name = "orders/order_detail.html"
    context_object_name = "order"

    def get_queryset(self):
        return Order.objects.filter(
            user=self.request.user
        ).prefetch_related("items", "items__product")


class SellerOrderListView(SellerRequiredMixin, ListView):
    model = OrderItem
    template_name = "orders/seller_order_list.html"
    context_object_name = "order_items"

    def get_queryset(self):
        queryset = OrderItem.objects.select_related(
            "order",
            "order__user",
            "product",
            "product__seller",
        ).order_by("-order__ordered_at")

        if self.request.user.is_staff:
            return queryset

        return queryset.filter(product__seller=self.request.user)


class SellerOrderStatusUpdateView(SellerRequiredMixin, UpdateView):
    model = Order
    form_class = OrderStatusForm
    template_name = "orders/order_status_form.html"
    success_url = reverse_lazy("orders:seller_order_list")

    def get_queryset(self):
        if self.request.user.is_staff:
            return Order.objects.all()

        return Order.objects.filter(
            items__product__seller=self.request.user
        ).distinct()

    def form_valid(self, form):
        response = super().form_valid(form)

        order = self.object

        if order.order_status == "cancelled":
            order.payment_status = "refunded"
            order.save()

        subject = f"Order Status Updated - Order #{order.id}"

        message = f"""
Hi {order.user.username},

Your order status has been updated.

Order ID: {order.id}

Current Status:
{order.get_order_status_display()}

Thank you for shopping with Verde Sphere.

Regards,
Verde Sphere
"""

        safe_send_mail(subject, message, order.user.email)

        messages.success(
            self.request,
            "Order status updated and customer notified."
        )

        return response


class CustomerOrderCancelView(LoginRequiredMixin, View):
    def post(self, request, pk):
        order = get_object_or_404(
            Order,
            pk=pk,
            user=request.user
        )

        if order.order_status in ["shipped", "delivered", "cancelled"]:
            messages.error(request, "This order cannot be cancelled.")
            return redirect("orders:order_detail", pk=order.pk)

        order.order_status = "cancelled"

        for item in order.items.all():
            item.product.stock_quantity += item.quantity
            item.product.save()

        if not order.eco_points_reversed:
            request.user.eco_points -= order.eco_points_earned

            if request.user.eco_points < 0:
                request.user.eco_points = 0

            request.user.save()
            order.eco_points_reversed = True

        order.save()

        subject = f"Order Cancelled - Order #{order.id}"

        message = f"""
Hi {request.user.username},

Your order has been cancelled successfully.

Order ID: {order.id}
Eco Points Reversed: {order.eco_points_earned}

Refund/payment status will be updated soon.

Regards,
Verde Sphere
"""

        safe_send_mail(subject, message, request.user.email)

        messages.success(
            request,
            "Order cancelled successfully. Eco points reversed."
        )

        return redirect("orders:order_list")


class OrderInvoicePDFView(LoginRequiredMixin, View):
    def get(self, request, pk):
        order = get_object_or_404(
            Order.objects.prefetch_related("items", "items__product"),
            pk=pk,
            user=request.user
        )

        response = HttpResponse(content_type="application/pdf")
        response["Content-Disposition"] = (
            f'attachment; filename="invoice_order_{order.id}.pdf"'
        )

        pdf = canvas.Canvas(response)
        pdf.setTitle(f"Invoice Order #{order.id}")

        y = 800

        pdf.setFont("Helvetica-Bold", 18)
        pdf.drawString(200, y, "Verde Sphere Invoice")

        y -= 40
        pdf.setFont("Helvetica", 12)
        pdf.drawString(50, y, f"Order ID: {order.id}")

        y -= 25
        pdf.drawString(50, y, f"Customer: {order.user.username}")

        y -= 25
        pdf.drawString(50, y, f"Email: {order.user.email}")

        y -= 25
        pdf.drawString(50, y, f"Ordered At: {order.ordered_at}")

        y -= 25
        pdf.drawString(50, y, f"Order Status: {order.get_order_status_display()}")

        y -= 25
        pdf.drawString(50, y, f"Payment Status: {order.get_payment_status_display()}")

        y -= 40
        pdf.setFont("Helvetica-Bold", 12)
        pdf.drawString(50, y, "Product")
        pdf.drawString(250, y, "Qty")
        pdf.drawString(310, y, "Price")
        pdf.drawString(390, y, "EcoScore")
        pdf.drawString(480, y, "Total")

        y -= 20
        pdf.setFont("Helvetica", 11)

        for item in order.items.all():
            pdf.drawString(50, y, item.product.name[:25])
            pdf.drawString(250, y, str(item.quantity))
            pdf.drawString(310, y, f"Rs.{item.price}")
            pdf.drawString(390, y, str(item.ecoscore))
            pdf.drawString(480, y, f"Rs.{item.total_price()}")

            y -= 25

        y -= 20
        pdf.setFont("Helvetica-Bold", 13)
        pdf.drawString(350, y, f"Total Amount: Rs.{order.total_amount}")

        y -= 25
        pdf.drawString(350, y, f"Eco Points: {order.eco_points_earned}")

        y -= 50
        pdf.setFont("Helvetica", 12)
        pdf.drawString(50, y, "Thank you for choosing sustainable products.")

        pdf.showPage()
        pdf.save()

        return response