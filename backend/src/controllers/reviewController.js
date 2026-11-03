const reviewModel = require('../models/reviewModel');
const roomModel = require('../models/roomModel');
const { notifyAll } = require('../config/socket');

const getRoomReviews = async (req, res, next) => {
  try {
    const roomId = parseInt(req.params.roomId, 10);
    const reviews = await reviewModel.findByRoomId(roomId);

    res.json({
      success: true,
      data: reviews,
    });
  } catch (err) {
    next(err);
  }
};

const createReview = async (req, res, next) => {
  try {
    const roomId = parseInt(req.params.roomId, 10);
    const userId = req.user.id;
    const { rating, comment } = req.body;

    const room = await roomModel.findById(roomId);
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Номер не найден',
      });
    }

    const newReview = await reviewModel.create({
      user_id: userId,
      room_id: roomId,
      rating: parseInt(rating, 10),
      comment,
    });

    // Recalculate room's average rating
    const updatedRating = await roomModel.recalculateRating(roomId);

    notifyAll('review_added', {
      roomId,
      rating: updatedRating,
      message: `Новый отзыв с оценкой ${rating}★ на номер "${room.title}"`,
    });

    res.status(201).json({
      success: true,
      message: 'Спасибо за ваш отзыв!',
      data: {
        ...newReview,
        username: req.user.username,
        newAverageRating: updatedRating,
      },
    });
  } catch (err) {
    next(err);
  }
};

const deleteReview = async (req, res, next) => {
  try {
    const reviewId = parseInt(req.params.id, 10);
    const review = await reviewModel.findById(reviewId);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Отзыв не найден',
      });
    }

    // Only owner of review or admin can delete
    if (req.user.role !== 'admin' && review.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'У вас нет прав для удаления этого отзыва',
      });
    }

    await reviewModel.delete(reviewId);
    await roomModel.recalculateRating(review.room_id);

    res.json({
      success: true,
      message: 'Отзыв успешно удален',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getRoomReviews,
  createReview,
  deleteReview,
};

