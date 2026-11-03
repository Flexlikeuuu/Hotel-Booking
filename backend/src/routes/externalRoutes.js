const express = require('express');
const router = express.Router();
const externalController = require('../controllers/externalController');
const { authenticate } = require('../middleware/authMiddleware');

router.get('/weather', externalController.getWeather);
router.get('/rates', externalController.getCurrencies);
router.post('/payment-simulate', authenticate, externalController.simulatePayment);

module.exports = router;

