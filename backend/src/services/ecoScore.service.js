function normalize(value, min, max) {
  if (max === min) return 0;
  const n = (value - min) / (max - min);
  // Clamp to [0, 1] so out-of-range values don't break the score
  return Math.min(1, Math.max(0, n));
}

function computeEcoScore({ C, W, P }, bounds, weights = { wc: 0.5, ww: 0.3, wp: 0.2 }) {
  const { Cmin, Cmax, Wmin, Wmax, Pmin, Pmax } = bounds;
  const Cn = normalize(C, Cmin, Cmax);
  const Wn = normalize(W, Wmin, Wmax);
  const Pn = normalize(P, Pmin, Pmax);

  // Higher eco impact => lower score; greener product => higher score
  const ecoImpact = weights.wc * Cn + weights.ww * Wn + weights.wp * Pn; // 0 (best) .. 1 (worst)
  const eco01 = 1 - ecoImpact;
  return Math.round(eco01 * 100);
}

module.exports = {
  normalize,
  computeEcoScore
};

