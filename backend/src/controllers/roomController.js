const roomModel = require('../models/roomModel');
const reviewModel = require('../models/reviewModel');
const { notifyAll } = require('../config/socket');

const getRooms = async (req, res, next) => {
  try {
    const {
      search,
      room_type,
      minPrice,
      maxPrice,
      capacity,
      sortBy,
      sortOrder,
      page,
      limit,
    } = req.query;

    const result = await roomModel.findAll({
      search,
      room_type,
      minPrice,
      maxPrice,
      capacity,
      sortBy,
      sortOrder,
      page,
      limit,
    });

    res.json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

const getRoomById = async (req, res, next) => {
  try {
    const roomId = parseInt(req.params.id, 10);
    const room = await roomModel.findById(roomId);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Гостиничный номер не найден',
      });
    }

    const reviews = await reviewModel.findByRoomId(roomId);

    res.json({
      success: true,
      data: {
        ...room,
        reviews,
      },
    });
  } catch (err) {
    next(err);
  }
};

const createRoom = async (req, res, next) => {
  try {
    const { title, room_type, description, price_per_night, capacity, image_url, amenities } = req.body;

    const newRoom = await roomModel.create({
      title,
      room_type,
      description,
      price_per_night,
      capacity,
      image_url,
      amenities: Array.isArray(amenities) ? amenities : [],
    });

    // Notify all connected clients about the new room via WebSockets
    notifyAll('room_created', {
      message: `Добавлен новый номер: ${newRoom.title}`,
      room: newRoom,
    });

    res.status(201).json({
      success: true,
      message: 'Номер успешно создан',
      data: newRoom,
    });
  } catch (err) {
    next(err);
  }
};

const updateRoom = async (req, res, next) => {
  try {
    const roomId = parseInt(req.params.id, 10);
    const existing = await roomModel.findById(roomId);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Номер не найден',
      });
    }

    const updated = await roomModel.update(roomId, req.body);

    // Notify clients about update
    notifyAll('room_updated', {
      message: `Информация о номере "${updated.title}" обновлена`,
      room: updated,
    });

    res.json({
      success: true,
      message: 'Информация о номере обновлена',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

const deleteRoom = async (req, res, next) => {
  try {
    const roomId = parseInt(req.params.id, 10);
    const deleted = await roomModel.delete(roomId);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Номер не найден',
      });
    }

    // Notify clients about deletion
    notifyAll('room_deleted', {
      message: `Номер #${roomId} был удален`,
      roomId,
    });

    res.json({
      success: true,
      message: 'Номер успешно удален',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
};

