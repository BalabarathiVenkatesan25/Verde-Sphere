const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Interaction = require('../models/Interaction');
const { applyDiscount } = require('../services/discount.service');

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
  }
  return cart;
}

// POST /api/cart/add
// body: { productId, quantity }
async function addToCart(req, res) {
  try {
    const userId = req.user.id;
    const { productId, quantity } = req.body;
    if (!productId || !quantity) {
      return res.status(400).json({ message: 'productId and quantity are required' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const { discount, finalPrice } = applyDiscount(product.price, product.ecoScore);
    const cart = await getOrCreateCart(userId);

    const existing = cart.items.find((i) => i.productId.toString() === productId);
    if (existing) {
      existing.quantity += quantity;
      existing.discountApplied = discount;
      existing.finalPrice = finalPrice;
      existing.ecoScore = product.ecoScore;
    } else {
      cart.items.push({
        productId,
        quantity,
        ecoScore: product.ecoScore,
        discountApplied: discount,
        finalPrice
      });
    }

    await cart.save();

    await Interaction.create({
      userId,
      productId,
      interactionType: 'add_to_cart'
    });

    return res.json(cart);
  } catch (err) {
    console.error('Add to cart error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

// GET /api/cart
async function getCart(req, res) {
  try {
    const userId = req.user.id;
    const cart = await getOrCreateCart(userId);
    await cart.populate('items.productId');

    let totalPrice = 0;
    let totalDiscount = 0;
    let totalEcoPoints = 0;

    cart.items.forEach((item) => {
      const linePrice = item.finalPrice * item.quantity;
      const lineDiscount = item.discountApplied * item.quantity;
      totalPrice += linePrice;
      totalDiscount += lineDiscount;
      // we will compute eco points later on order
    });

    return res.json({
      cart,
      totals: {
        totalPrice,
        totalDiscount,
        totalEcoPoints
      }
    });
  } catch (err) {
    console.error('Get cart error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

// POST /api/cart/clear
async function clearCart(req, res) {
  try {
    const userId = req.user.id;
    const cart = await getOrCreateCart(userId);
    cart.items = [];
    await cart.save();
    return res.json(cart);
  } catch (err) {
    console.error('Clear cart error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

module.exports = {
  addToCart,
  getCart,
  clearCart
};

