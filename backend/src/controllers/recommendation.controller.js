const Product = require('../models/Product');
const { computePreferenceScoresForUser, computeFinalRecommendationScore } = require('../services/preferenceScore.service');

// GET /api/recommendations
async function getRecommendations(req, res) {
  try {
    const userId = req.user.id;
    const [products, preferenceScores] = await Promise.all([
      Product.find(),
      computePreferenceScoresForUser(userId)
    ]);

    const prefMap = new Map();
    preferenceScores.forEach((p) => {
      prefMap.set(p.productId.toString(), p.preferenceScore);
    });

    const scored = products.map((p) => {
      const preferenceScore = prefMap.get(p._id.toString()) || 0;
      const finalScore = computeFinalRecommendationScore(preferenceScore, p.ecoScore);
      return {
        product: p,
        preferenceScore,
        ecoScore: p.ecoScore,
        finalScore
      };
    });

    scored.sort((a, b) => b.finalScore - a.finalScore);

    return res.json(scored);
  } catch (err) {
    console.error('Recommendation error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

module.exports = {
  getRecommendations
};

