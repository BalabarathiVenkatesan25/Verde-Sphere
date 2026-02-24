const User = require('../models/User');
const Order = require('../models/Order');

// GET /api/dashboard/summary
async function getDashboardSummary(req, res) {
  try {
    const userId = req.user.id;
    const user = await User.findById(userId);
    const orders = await Order.find({ userId }).sort({ createdAt: -1 }).limit(5);

    const totalOrders = await Order.countDocuments({ userId });
    const totalSpentAgg = await Order.aggregate([
      { $match: { userId: user._id } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } }
    ]);
    const totalSpent = totalSpentAgg[0]?.total || 0;

    return res.json({
      ecoPoints: user.ecoPoints,
      totalCarbonSaved: user.totalCarbonSaved,
      totalOrders,
      totalSpent,
      recentOrders: orders
    });
  } catch (err) {
    console.error('Dashboard error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

module.exports = {
  getDashboardSummary
};

