const express = require('express');
const { addToCart, getCart, clearCart } = require('../controllers/cart.controller');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.post('/add', verifyToken, addToCart);
router.get('/', verifyToken, getCart);
router.post('/clear', verifyToken, clearCart);

module.exports = router;

