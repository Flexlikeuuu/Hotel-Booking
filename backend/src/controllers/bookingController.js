const bookingModel = require('../models/bookingModel');
const roomModel = require('../models/roomModel');
const { notifyAll, notifyUser } = require('../config/socket');

const createBooking = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { room_id, check_in, check_out, guests_count, special_requests, payment_status } = req.body;

    const room = await roomModel.findById(room_id);
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Выбранный номер не найден',
      });
    }

    if (room.status === 'maintenance') {
      return res.status(400).json({
        success: false,
        message: 'Номер находится на техническом обслуживании и недоступен для бронирования',
      });
    }

    if (guests_count > room.capacity) {
      return res.status(400).json({
        success: false,
        message: `Вместимость номера ограничена: максимум ${room.capacity} гостей`,
      });
    }

    // Availability check
    const isAvailable = await bookingModel.checkRoomAvailability(room_id, check_in, check_out);
    if (!isAvailable) {
      return res.status(409).json({
        success: false,
        message: 'К сожалению, на выбранные даты номер уже забронирован. Пожалуйста, выберите другие даты.',
      });
    }

    // Calculate total price
    const checkInDate = new Date(check_in);
    const checkOutDate = new Date(check_out);
    const diffTime = Math.abs(checkOutDate - checkInDate);
    const nights = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (nights <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Продолжительность проживания должна составлять минимум 1 ночь',
      });
    }

    const totalPrice = (nights * parseFloat(room.price_per_night)).toFixed(2);

    const newBooking = await bookingModel.create({
      user_id: userId,
      room_id,
      check_in,
      check_out,
      guests_count,
      total_price: totalPrice,
      special_requests,
      payment_status: payment_status === 'paid' ? 'paid' : 'unpaid',
    });

    // Notify administrators via WebSockets about new booking
    notifyAll('booking_created', {
      message: `Новое бронирование #${newBooking.id} от ${req.user.username} на номер "${room.title}"!`,
      booking: {
        ...newBooking,
        username: req.user.username,
        room_title: room.title,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Номер успешно забронирован!',
      data: {
        ...newBooking,
        room_title: room.title,
        nights,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getMyBookings = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const bookings = await bookingModel.findByUserId(userId);

    res.json({
      success: true,
      data: bookings,
    });
  } catch (err) {
    next(err);
  }
};

const getAllBookings = async (req, res, next) => {
  try {
    const { status, sortBy, sortOrder } = req.query;
    const bookings = await bookingModel.findAll({ status, sortBy, sortOrder });

    res.json({
      success: true,
      data: bookings,
    });
  } catch (err) {
    next(err);
  }
};

const updateBookingStatus = async (req, res, next) => {
  try {
    const bookingId = parseInt(req.params.id, 10);
    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Недопустимый статус бронирования',
      });
    }

    const booking = await bookingModel.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Бронирование не найдено',
      });
    }

    // If regular user, they can only cancel their own pending/confirmed booking
    if (req.user.role !== 'admin') {
      if (booking.user_id !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'У вас нет прав для изменения этого бронирования',
        });
      }
      if (status !== 'cancelled') {
        return res.status(403).json({
          success: false,
          message: 'Клиент может только отменить бронирование',
        });
      }
    }

    const updated = await bookingModel.updateStatus(bookingId, status);

    // Real-time notification to the user and admins
    const statusTitles = {
      confirmed: 'подтверждено ✅',
      cancelled: 'отменено ❌',
      completed: 'завершено 🏨',
      pending: 'в ожидании ⏳',
    };

    notifyAll('booking_status_updated', {
      bookingId,
      status,
      userId: booking.user_id,
      message: `Статус бронирования #${bookingId} изменен на: ${statusTitles[status] || status}`,
    });

    res.json({
      success: true,
      message: 'Статус бронирования успешно обновлен',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

const deleteBooking = async (req, res, next) => {
  try {
    const bookingId = parseInt(req.params.id, 10);
    const deleted = await bookingModel.delete(bookingId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Бронирование не найдено',
      });
    }

    notifyAll('booking_deleted', {
      bookingId,
      message: `Бронирование #${bookingId} удалено администратором`,
    });

    res.json({
      success: true,
      message: 'Бронирование успешно удалено',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createBooking,
  getMyBookings,
  getAllBookings,
  updateBookingStatus,
  deleteBooking,
};

