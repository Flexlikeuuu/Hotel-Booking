const db = require('../config/db');

const bookingModel = {
  /**
   * Check if room is available for the given date range
   */
  async checkRoomAvailability(roomId, checkIn, checkOut, excludeBookingId = null) {
    let query = `
      SELECT id FROM bookings
      WHERE room_id = $1
        AND status NOT IN ('cancelled')
        AND check_in < $3
        AND check_out > $2
    `;
    const params = [roomId, checkIn, checkOut];

    if (excludeBookingId) {
      query += ' AND id != $4';
      params.push(excludeBookingId);
    }

    const { rows } = await db.query(query, params);
    return rows.length === 0;
  },

  async create({
    user_id,
    room_id,
    check_in,
    check_out,
    guests_count,
    total_price,
    special_requests = null,
    payment_status = 'unpaid',
  }) {
    const query = `
      INSERT INTO bookings (user_id, room_id, check_in, check_out, guests_count, total_price, special_requests, payment_status, status)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'pending')
      RETURNING *
    `;
    const { rows } = await db.query(query, [
      user_id,
      room_id,
      check_in,
      check_out,
      guests_count,
      total_price,
      special_requests,
      payment_status,
    ]);
    return rows[0];
  },

  async findByUserId(userId) {
    const query = `
      SELECT 
        b.id, b.user_id, b.room_id, b.check_in, b.check_out, b.guests_count,
        b.total_price, b.status, b.payment_status, b.special_requests, b.created_at,
        r.title AS room_title, r.room_type, r.image_url AS room_image, r.price_per_night
      FROM bookings b
      JOIN rooms r ON b.room_id = r.id
      WHERE b.user_id = $1
      ORDER BY b.created_at DESC
    `;
    const { rows } = await db.query(query, [userId]);
    return rows;
  },

  async findAll({ status = null, sortBy = 'created_at', sortOrder = 'DESC' }) {
    let query = `
      SELECT 
        b.id, b.user_id, b.room_id, b.check_in, b.check_out, b.guests_count,
        b.total_price, b.status, b.payment_status, b.special_requests, b.created_at,
        u.username, u.email, u.phone,
        r.title AS room_title, r.room_type
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN rooms r ON b.room_id = r.id
    `;
    const params = [];

    if (status && status !== 'all') {
      params.push(status);
      query += ' WHERE b.status = $1';
    }

    const order = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
    const allowedSort = {
      created_at: 'b.created_at',
      check_in: 'b.check_in',
      total_price: 'b.total_price',
      id: 'b.id',
    };
    const col = allowedSort[sortBy] || 'b.created_at';

    query += ` ORDER BY ${col} ${order}`;

    const { rows } = await db.query(query, params);
    return rows;
  },

  async findById(id) {
    const query = `
      SELECT 
        b.*, 
        u.username, u.email, u.phone,
        r.title AS room_title, r.room_type, r.price_per_night, r.image_url AS room_image
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN rooms r ON b.room_id = r.id
      WHERE b.id = $1
    `;
    const { rows } = await db.query(query, [id]);
    return rows[0] || null;
  },

  async updateStatus(id, status) {
    const query = `
      UPDATE bookings
      SET status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    const { rows } = await db.query(query, [status, id]);
    return rows[0] || null;
  },

  async updatePaymentStatus(id, payment_status) {
    const query = `
      UPDATE bookings
      SET payment_status = $1, updated_at = CURRENT_TIMESTAMP
      WHERE id = $2
      RETURNING *
    `;
    const { rows } = await db.query(query, [payment_status, id]);
    return rows[0] || null;
  },

  async delete(id) {
    const query = 'DELETE FROM bookings WHERE id = $1 RETURNING id';
    const { rows } = await db.query(query, [id]);
    return rows[0] || null;
  },
};

module.exports = bookingModel;

