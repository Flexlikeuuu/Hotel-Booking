const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { bookingValidation } = require('../middleware/validatorMiddleware');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

router.post('/', authenticate, bookingValidation, bookingController.createBooking);
router.get('/my', authenticate, bookingController.getMyBookings);
router.get('/', authenticate, requireAdmin, bookingController.getAllBookings);
router.put('/:id/status', authenticate, bookingController.updateBookingStatus);
router.delete('/:id', authenticate, requireAdmin, bookingController.deleteBooking);

module.exports = router;
