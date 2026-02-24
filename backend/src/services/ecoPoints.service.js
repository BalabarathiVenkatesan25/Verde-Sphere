const INTERACTION_QUALITY = {
  view: 0.2,
  add_to_cart: 0.5,
  purchase: 1.0
};

function computeEcoPoints(ecoScore, interactionType, k = 1) {
  const q = INTERACTION_QUALITY[interactionType] ?? 0;
  return Math.round(k * ecoScore * q);
}

module.exports = {
  computeEcoPoints,
  INTERACTION_QUALITY
};

