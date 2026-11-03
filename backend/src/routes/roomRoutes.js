const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const reviewController = require('../controllers/reviewController');
const { roomValidation, reviewValidation } = require('../middleware/validatorMiddleware');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

// Public room listings with search, filter, sort, pagination
router.get('/', roomController.getRooms);
router.get('/:id', roomController.getRoomById);

// Reviews for a room
router.get('/:roomId/reviews', reviewController.getRoomReviews);
router.post('/:roomId/reviews', authenticate, reviewValidation, reviewController.createReview);

// Admin-only Room management (CRUD)
router.post('/', authenticate, requireAdmin, roomValidation, roomController.createRoom);
router.put('/:id', authenticate, requireAdmin, roomController.updateRoom);
router.delete('/:id', authenticate, requireAdmin, roomController.deleteRoom);

module.exports = router;

