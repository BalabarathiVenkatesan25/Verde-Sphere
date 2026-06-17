const express = require('express');
const { searchProducts, scanProduct, productFeed, getProductById } = require('../controllers/product.controller');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.get('/search', verifyToken, searchProducts);
router.get('/scan', verifyToken, scanProduct);
router.get('/feed', verifyToken, productFeed);
router.get('/:id', verifyToken, getProductById);

module.exports = router;

