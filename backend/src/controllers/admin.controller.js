const Product = require('../models/Product');
const Order = require('../models/Order');
const User = require('../models/User');
const { applyDiscount } = require('../services/discount.service');
const { computeEcoScore } = require('../services/ecoScore.service');

// For simplicity, use fixed bounds for normalization
const BOUNDS = {
  Cmin: 0,
  Cmax: 100,
  Wmin: 0,
  Wmax: 500,
  Pmin: 0,
  Pmax: 500
};

function computeEcoFields({ price, carbonFootprint, waterUsage, plasticImpact }) {
  const ecoScore = computeEcoScore(
    { C: carbonFootprint, W: waterUsage, P: plasticImpact },
    BOUNDS
  );
  const { discountPercentage, finalPrice } = (function () {
    const { discountPercentage, finalPrice } = applyDiscount(price, ecoScore);
    return { discountPercentage, finalPrice };
  })();

  return { ecoScore, discountPercentage, finalPrice };
}

// POST /api/admin/products
async function createProduct(req, res) {
  try {
    const adminId = req.user.id;
    const {
      name,
      description,
      imageUrl,
      colorVariants,
      barcode,
      category,
      price,
      stock,
      carbonFootprint,
      waterUsage,
      plasticImpact
    } = req.body;

    if (
      !name ||
      price == null ||
      stock == null ||
      carbonFootprint == null ||
      waterUsage == null ||
      plasticImpact == null
    ) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    const { ecoScore, discountPercentage, finalPrice } = computeEcoFields({
      price,
      carbonFootprint,
      waterUsage,
      plasticImpact
    });

    const product = await Product.create({
      name,
      description,
      imageUrl,
      colorVariants,
      barcode,
      category,
      price,
      stock,
      carbonFootprint,
      waterUsage,
      plasticImpact,
      ecoScore,
      discountPercentage,
      finalPrice,
      greenTag: ecoScore > 75,
      createdBy: adminId
    });

    return res.status(201).json(product);
  } catch (err) {
    console.error('Create product error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

// GET /api/admin/products
async function getMyProducts(req, res) {
  try {
    const adminId = req.user.id;
    const products = await Product.find({ createdBy: adminId }).sort({ createdAt: -1 });
    return res.json(products);
  } catch (err) {
    console.error('Get admin products error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

// PUT /api/admin/products/:id
async function updateProduct(req, res) {
  try {
    const adminId = req.user.id;
    const product = await Product.findOne({ _id: req.params.id, createdBy: adminId });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const updatable = [
      'name',
      'description',
      'imageUrl',
      'colorVariants',
      'barcode',
      'category',
      'price',
      'stock',
      'carbonFootprint',
      'waterUsage',
      'plasticImpact'
    ];
    updatable.forEach((field) => {
      if (req.body[field] != null) {
        product[field] = req.body[field];
      }
    });

    const { ecoScore, discountPercentage, finalPrice } = computeEcoFields({
      price: product.price,
      carbonFootprint: product.carbonFootprint,
      waterUsage: product.waterUsage,
      plasticImpact: product.plasticImpact
    });
    product.ecoScore = ecoScore;
    product.discountPercentage = discountPercentage;
    product.finalPrice = finalPrice;
    product.greenTag = ecoScore > 75;

    await product.save();
    return res.json(product);
  } catch (err) {
    console.error('Update product error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

// DELETE /api/admin/products/:id
async function deleteProduct(req, res) {
  try {
    const adminId = req.user.id;
    const product = await Product.findOneAndDelete({
      _id: req.params.id,
      createdBy: adminId
    });
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    return res.json({ message: 'Deleted' });
  } catch (err) {
    console.error('Delete product error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

// GET /api/admin/orders
async function getAdminOrders(req, res) {
  try {
    const adminId = req.user.id;
    const adminProducts = await Product.find({ createdBy: adminId }).select('_id');
    const adminProductIds = adminProducts.map((p) => p._id);

    if (!adminProductIds.length) {
      return res.json([]);
    }

    const orders = await Order.find({
      'products.productId': { $in: adminProductIds }
    })
      .sort({ createdAt: -1 })
      .populate('products.productId')
      .populate('userId', 'name email');

    return res.json(orders);
  } catch (err) {
    console.error('Get admin orders error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

// PATCH /api/admin/orders/:id/status
async function updateOrderStatus(req, res) {
  try {
    const adminId = req.user.id;
    const { status } = req.body;
    if (!['Accepted', 'Dispatched', 'Delivered'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    // Ensure order contains at least one product created by this admin
    const adminProducts = await Product.find({ createdBy: adminId }).select('_id');
    const adminProductIds = adminProducts.map((p) => p._id.toString());

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const hasAdminProduct = order.products.some((p) =>
      adminProductIds.includes(p.productId.toString())
    );
    if (!hasAdminProduct) {
      return res.status(403).json({ message: 'Not authorized for this order' });
    }

    const previousStatus = order.status;
    order.status = status;
    await order.save();

    // On Delivered: grant EcoPoints and carbonSaved to user if not already granted
    if (status === 'Delivered' && previousStatus !== 'Delivered') {
      const user = await User.findById(order.userId);
      user.ecoPoints += order.totalEcoPoints;
      user.totalCarbonSaved += order.carbonSaved;
      await user.save();
    }

    return res.json(order);
  } catch (err) {
    console.error('Update order status error', err);
    return res.status(500).json({ message: 'Server error' });
  }
}

module.exports = {
  createProduct,
  getMyProducts,
  updateProduct,
  deleteProduct,
  getAdminOrders,
  updateOrderStatus
};

