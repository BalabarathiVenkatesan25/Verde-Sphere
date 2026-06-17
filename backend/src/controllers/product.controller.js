const Product = require('../models/Product');
const Interaction = require('../models/Interaction');
const { applyDiscount } = require('../services/discount.service');

async function logInteraction(req, productId, type) {
  try {
    if (!req.user || !req.user.id) return;
    await Interaction.create({
      userId: req.user.id,
      productId,
      interactionType: type
    });
  } catch (err) {
    console.error('Failed to log interaction', err);
  }
}

function attachPricing(productDoc) {
  const product = productDoc.toObject();
  const { discount, finalPrice, discountPercentage } = applyDiscount(product.price, product.ecoScore);
  return {
    ...product,
    discount,
    finalPrice,
    discountPercentage
  };
}

// GET /api/products/search?q=...
async function searchProducts(req, res) {
  try {
    const q = req.query.q || '';
    const regex = new RegExp(q, 'i');
    const products = await Product.find({
      $or: [{ name: regex }, { brand: regex }, { category: regex }]
    }).limit(50);

    const enriched = products.map(attachPricing);

    if (req.user && products.length) {
      await Promise.all(products.map((p) => logInteraction(req, p._id, 'search')));
    }

    return res.json(enriched);
  } catch (err) {
    console.error('Search error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

// GET /api/products/scan?barcode=...
async function scanProduct(req, res) {
  try {
    const barcode = req.query.barcode;
    if (!barcode) {
      return res.status(400).json({ message: 'Barcode is required' });
    }
    const product = await Product.findOne({ barcode });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await logInteraction(req, product._id, 'scan');
    return res.json(attachPricing(product));
  } catch (err) {
    console.error('Scan error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

// GET /api/products/feed
async function productFeed(req, res) {
  try {
    const products = await Product.find().sort({ createdAt: -1 }).limit(50);
    const enriched = products.map(attachPricing);

    if (req.user && products.length) {
      await Promise.all(products.map((p) => logInteraction(req, p._id, 'view')));
    }

    return res.json(enriched);
  } catch (err) {
    console.error('Feed error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

// GET /api/products/:id
async function getProductById(req, res) {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    await logInteraction(req, product._id, 'view');
    return res.json(attachPricing(product));
  } catch (err) {
    console.error('Get product error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

module.exports = {
  searchProducts,
  scanProduct,
  productFeed,
  getProductById
};

