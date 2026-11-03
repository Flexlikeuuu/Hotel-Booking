const db = require('../config/db');

const reviewModel = {
  async findByRoomId(roomId) {
    const query = `
      SELECT r.id, r.room_id, r.rating, r.comment, r.created_at,
             u.username, u.id AS user_id
      FROM reviews r
      JOIN users u ON r.user_id = u.id
      WHERE r.room_id = $1
      ORDER BY r.created_at DESC
    `;
    const { rows } = await db.query(query, [roomId]);
    return rows;
  },

  async create({ user_id, room_id, rating, comment }) {
    const query = `
      INSERT INTO reviews (user_id, room_id, rating, comment)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const { rows } = await db.query(query, [user_id, room_id, rating, comment]);
    return rows[0];
  },

  async findById(id) {
    const query = 'SELECT * FROM reviews WHERE id = $1';
    const { rows } = await db.query(query, [id]);
    return rows[0] || null;
  },

  async delete(id) {
    const query = 'DELETE FROM reviews WHERE id = $1 RETURNING id, room_id';
    const { rows } = await db.query(query, [id]);
    return rows[0] || null;
  },
};

module.exports = reviewModel;

