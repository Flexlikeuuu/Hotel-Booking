const db = require('../config/db');

const userModel = {
  async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE LOWER(email) = LOWER($1)';
    const { rows } = await db.query(query, [email]);
    return rows[0] || null;
  },

  async findById(id) {
    const query = 'SELECT id, username, email, role, phone, created_at FROM users WHERE id = $1';
    const { rows } = await db.query(query, [id]);
    return rows[0] || null;
  },

  async createUser({ username, email, password_hash, role = 'user', phone = null }) {
    const query = `
      INSERT INTO users (username, email, password_hash, role, phone)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, username, email, role, phone, created_at
    `;
    const { rows } = await db.query(query, [username, email, password_hash, role, phone]);
    return rows[0];
  },

  async getAllUsers() {
    const query = 'SELECT id, username, email, role, phone, created_at FROM users ORDER BY created_at DESC';
    const { rows } = await db.query(query);
    return rows;
  },
};

module.exports = userModel;

