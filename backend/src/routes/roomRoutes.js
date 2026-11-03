const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const reviewController = require('../controllers/reviewController');
const { roomValidation, reviewValidation } = require('../middleware/validatorMiddleware');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

router.get('/', roomController.getRooms);
router.get('/:id', roomController.getRoomById);

router.get('/:roomId/reviews', reviewController.getRoomReviews);
router.post('/:roomId/reviews', authenticate, reviewValidation, reviewController.createReview);

router.post('/', authenticate, requireAdmin, roomValidation, roomController.createRoom);
router.put('/:id', authenticate, requireAdmin, roomController.updateRoom);
router.delete('/:id', authenticate, requireAdmin, roomController.deleteRoom);

module.exports = router;
