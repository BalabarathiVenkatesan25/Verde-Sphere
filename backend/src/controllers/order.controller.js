const Cart = require('../models/Cart');
const Order = require('../models/Order');
const User = require('../models/User');
const Product = require('../models/Product');
const Interaction = require('../models/Interaction');
const { computeEcoPoints } = require('../services/ecoPoints.service');

// POST /api/orders
async function placeOrder(req, res) {
  try {
    const userId = req.user.id;
    const { address, location, mobileNumber } = req.body;

    if (!address || !location || !mobileNumber) {
      return res.status(400).json({ message: 'Address, location, and mobile number are required' });
    }
    const cart = await Cart.findOne({ userId }).populate('items.productId');
    if (!cart || !cart.items.length) {
      return res.status(400).json({ message: 'Cart is empty' });
    }

    let totalAmount = 0;
    let totalEcoPoints = 0;
    let carbonSaved = 0;

    const products = [];

    // Check stock and prepare order products
    for (const item of cart.items) {
      const productDoc = await Product.findById(item.productId._id);
      if (!productDoc) {
        return res.status(400).json({ message: 'Product not found in catalog' });
      }
      if (productDoc.stock < item.quantity) {
        return res
          .status(400)
          .json({ message: `Insufficient stock for ${productDoc.name}` });
      }

      const linePrice = item.finalPrice * item.quantity;
      totalAmount += linePrice;

      carbonSaved += (item.ecoScore / 100) * item.quantity;
      const points = computeEcoPoints(item.ecoScore, 'purchase');
      totalEcoPoints += points;

      products.push({
        productId: item.productId._id,
        quantity: item.quantity,
        price: item.finalPrice,
        ecoScore: item.ecoScore
      });
    }

    // Reduce stock
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.productId._id, {
        $inc: { stock: -item.quantity }
      });
    }

    const order = await Order.create({
      userId,
      products,
      totalAmount,
      totalEcoPoints,
      carbonSaved,
      address,
      location,
      mobileNumber
    });

    // Log interactions
    await Promise.all(
      products.map((p) =>
        Interaction.create({
          userId,
          productId: p.productId,
          interactionType: 'purchase'
        })
      )
    );

    // Clear cart
    cart.items = [];
    await cart.save();

    return res.status(201).json({ order });
  } catch (err) {
    console.error('Place order error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

// GET /api/orders/history
async function getOrders(req, res) {
  try {
    const userId = req.user.id;
    const orders = await Order.find({ userId })
      .sort({ createdAt: -1 })
      .populate('products.productId');
    return res.json(orders);
  } catch (err) {
    console.error('Get orders error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

module.exports = {
  placeOrder,
  getOrders
};

