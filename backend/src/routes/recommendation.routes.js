const express = require('express');
const { getRecommendations } = require('../controllers/recommendation.controller');
const { verifyToken } = require('../middleware/auth');

const router = express.Router();

router.get('/', verifyToken, getRecommendations);

module.exports = router;

