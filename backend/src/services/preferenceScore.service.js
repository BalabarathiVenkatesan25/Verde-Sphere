const Interaction = require('../models/Interaction');

const PREF_WEIGHTS = {
  view: 1,
  add_to_cart: 3,
  purchase: 5
};

async function computePreferenceScoresForUser(userId) {
  const interactions = await Interaction.aggregate([
    { $match: { userId } },
    {
      $group: {
        _id: '$productId',
        viewCount: {
          $sum: { $cond: [{ $eq: ['$interactionType', 'view'] }, 1, 0] }
        },
        addCount: {
          $sum: { $cond: [{ $eq: ['$interactionType', 'add_to_cart'] }, 1, 0] }
        },
        purchaseCount: {
          $sum: { $cond: [{ $eq: ['$interactionType', 'purchase'] }, 1, 0] }
        }
      }
    }
  ]);

  let maxScore = 0;
  const scores = interactions.map((i) => {
    const raw =
      i.viewCount * PREF_WEIGHTS.view +
      i.addCount * PREF_WEIGHTS.add_to_cart +
      i.purchaseCount * PREF_WEIGHTS.purchase;
    maxScore = Math.max(maxScore, raw);
    return { productId: i._id, raw };
  });

  return scores.map((s) => ({
    productId: s.productId,
    preferenceScore: maxScore ? s.raw / maxScore : 0
  }));
}

function computeFinalRecommendationScore(preferenceScore, ecoScore) {
  const ecoNorm = ecoScore / 100;
  return 0.6 * preferenceScore + 0.4 * ecoNorm;
}

module.exports = {
  computePreferenceScoresForUser,
  computeFinalRecommendationScore
};

