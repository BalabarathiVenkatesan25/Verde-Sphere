const express = require('express');
const { verifyToken, verifyAdmin } = require('../middleware/auth');
const {
  createProduct,
  getMyProducts,
  updateProduct,
  deleteProduct,
  getAdminOrders,
  updateOrderStatus
} = require('../controllers/admin.controller');

const router = express.Router();

// Product management
router.post('/products', verifyToken, verifyAdmin, createProduct);
router.get('/products', verifyToken, verifyAdmin, getMyProducts);
router.put('/products/:id', verifyToken, verifyAdmin, updateProduct);
router.delete('/products/:id', verifyToken, verifyAdmin, deleteProduct);

// Orders management
router.get('/orders', verifyToken, verifyAdmin, getAdminOrders);
router.patch('/orders/:id/status', verifyToken, verifyAdmin, updateOrderStatus);

module.exports = router;

