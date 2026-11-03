const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController');
const { bookingValidation } = require('../middleware/validatorMiddleware');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');

// User routes
router.post('/', authenticate, bookingValidation, bookingController.createBooking);
router.get('/my', authenticate, bookingController.getMyBookings);

// Admin route to view all bookings
router.get('/', authenticate, requireAdmin, bookingController.getAllBookings);

// Update status (Admin or User cancellation)
router.put('/:id/status', authenticate, bookingController.updateBookingStatus);

// Delete booking (Admin only)
router.delete('/:id', authenticate, requireAdmin, bookingController.deleteBooking);

module.exports = router;

