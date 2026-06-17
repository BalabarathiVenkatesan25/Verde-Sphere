const express = require('express');
const { placeOrder, getOrders } = require('../controllers/order.controller');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.post('/', verifyToken, placeOrder);
router.get('/history', verifyToken, getOrders);

module.exports = router;

