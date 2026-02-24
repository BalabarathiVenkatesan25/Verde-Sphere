function getDiscountPercentage(ecoScore) {
  if (ecoScore <= 30) return 0;
  if (ecoScore <= 50) return 5;
  if (ecoScore <= 70) return 10;
  if (ecoScore <= 85) return 15;
  return 20;
}

function applyDiscount(price, ecoScore) {
  const discountPercentage = getDiscountPercentage(ecoScore);
  const discount = (price * discountPercentage) / 100;
  const finalPrice = price - discount;
  return { discountPercentage, discount, finalPrice };
}

module.exports = {
  getDiscountPercentage,
  applyDiscount
};

