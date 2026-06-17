from products.models import Product
from orders.models import OrderItem
from wishlist.models import Wishlist
from reviews.models import Review


def get_recommended_products(user, limit=6):
    """
    Hybrid Recommendation Score:
    - Purchased category match
    - Wishlist category match
    - Review rating match
    - EcoScore
    """

    purchased_categories = list(
        OrderItem.objects.filter(
            order__user=user
        ).values_list(
            "product__category_id",
            flat=True
        )
    )

    wishlist_categories = list(
        Wishlist.objects.filter(
            user=user
        ).values_list(
            "product__category_id",
            flat=True
        )
    )

    reviewed_products = Review.objects.filter(user=user)

    reviewed_category_scores = {}

    for review in reviewed_products:
        category_id = review.product.category_id
        reviewed_category_scores[category_id] = review.rating * 20

    already_purchased_products = OrderItem.objects.filter(
        order__user=user
    ).values_list(
        "product_id",
        flat=True
    )

    products = Product.objects.filter(
        is_active=True,
        stock_quantity__gt=0
    ).exclude(
        id__in=already_purchased_products
    ).select_related("category")

    recommended = []

    for product in products:
        preference_score = 30

        if product.category_id in purchased_categories:
            preference_score += 35

        if product.category_id in wishlist_categories:
            preference_score += 20

        if product.category_id in reviewed_category_scores:
            preference_score += reviewed_category_scores[product.category_id] * 0.3

        if preference_score > 100:
            preference_score = 100

        final_score = (0.7 * preference_score) + (0.3 * product.ecoscore)

        recommended.append({
            "product": product,
            "final_score": round(final_score, 2),
            "preference_score": round(preference_score, 2),
        })

    recommended = sorted(
        recommended,
        key=lambda item: item["final_score"],
        reverse=True
    )

    return recommended[:limit]