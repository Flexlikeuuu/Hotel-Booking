const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { authenticate } = require('../middleware/authMiddleware');

router.delete('/:id', authenticate, reviewController.deleteReview);

module.exports = router;

