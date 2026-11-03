const db = require('../config/db');

const roomModel = {
  async findAll({
    search = '',
    room_type = '',
    minPrice = null,
    maxPrice = null,
    capacity = null,
    sortBy = 'id',
    sortOrder = 'ASC',
    page = 1,
    limit = 50,
  }) {
    let whereConditions = [];
    let values = [];
    let index = 1;

    if (search && search.trim() !== '') {
      whereConditions.push(`(title ILIKE $${index} OR description ILIKE $${index})`);
      values.push(`%${search.trim()}%`);
      index++;
    }

    if (room_type && room_type.trim() !== '') {
      whereConditions.push(`room_type = $${index}`);
      values.push(room_type.trim());
      index++;
    }

    if (minPrice !== null && minPrice !== undefined && minPrice !== '') {
      whereConditions.push(`price_per_night >= $${index}`);
      values.push(parseFloat(minPrice));
      index++;
    }

    if (maxPrice !== null && maxPrice !== undefined && maxPrice !== '') {
      whereConditions.push(`price_per_night <= $${index}`);
      values.push(parseFloat(maxPrice));
      index++;
    }

    if (capacity !== null && capacity !== undefined && capacity !== '') {
      whereConditions.push(`capacity >= $${index}`);
      values.push(parseInt(capacity, 10));
      index++;
    }

    const whereClause = whereConditions.length > 0 ? `WHERE ${whereConditions.join(' AND ')}` : '';

    // Allowed sort columns
    const allowedSortColumns = {
      id: 'id',
      price: 'price_per_night',
      price_per_night: 'price_per_night',
      rating: 'rating',
      capacity: 'capacity',
      title: 'title',
      created_at: 'created_at',
    };

    const sortColumn = allowedSortColumns[sortBy] || 'id';
    const order = (sortOrder || 'ASC').toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

    // Count query
    const countQuery = `SELECT COUNT(*) FROM rooms ${whereClause}`;
    const countRes = await db.query(countQuery, values);
    const total = parseInt(countRes.rows[0].count, 10);

    // Pagination
    const offset = (Math.max(1, parseInt(page, 10)) - 1) * parseInt(limit, 10);
    values.push(parseInt(limit, 10));
    const limitIndex = index++;
    values.push(offset);
    const offsetIndex = index++;

    const dataQuery = `
      SELECT id, title, room_type, description, price_per_night, capacity, image_url, amenities, status, rating, created_at, updated_at
      FROM rooms
      ${whereClause}
      ORDER BY ${sortColumn} ${order}
      LIMIT $${limitIndex} OFFSET $${offsetIndex}
    `;

    const { rows } = await db.query(dataQuery, values);

    return {
      total,
      page: parseInt(page, 10),
      totalPages: Math.ceil(total / parseInt(limit, 10)) || 1,
      rooms: rows,
    };
  },

  async findById(id) {
    const query = 'SELECT * FROM rooms WHERE id = $1';
    const { rows } = await db.query(query, [id]);
    return rows[0] || null;
  },

  async create({ title, room_type, description, price_per_night, capacity, image_url, amenities = [] }) {
    const query = `
      INSERT INTO rooms (title, room_type, description, price_per_night, capacity, image_url, amenities)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const { rows } = await db.query(query, [
      title,
      room_type,
      description,
      price_per_night,
      capacity,
      image_url,
      amenities,
    ]);
    return rows[0];
  },

  async update(id, { title, room_type, description, price_per_night, capacity, image_url, amenities, status }) {
    const query = `
      UPDATE rooms
      SET title = COALESCE($1, title),
          room_type = COALESCE($2, room_type),
          description = COALESCE($3, description),
          price_per_night = COALESCE($4, price_per_night),
          capacity = COALESCE($5, capacity),
          image_url = COALESCE($6, image_url),
          amenities = COALESCE($7, amenities),
          status = COALESCE($8, status),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = $9
      RETURNING *
    `;
    const { rows } = await db.query(query, [
      title,
      room_type,
      description,
      price_per_night,
      capacity,
      image_url,
      amenities,
      status,
      id,
    ]);
    return rows[0] || null;
  },

  async delete(id) {
    const query = 'DELETE FROM rooms WHERE id = $1 RETURNING id';
    const { rows } = await db.query(query, [id]);
    return rows[0] || null;
  },

  async recalculateRating(roomId) {
    const query = `
      UPDATE rooms
      SET rating = COALESCE(
        (SELECT ROUND(AVG(rating)::numeric, 1) FROM reviews WHERE room_id = $1),
        5.0
      )
      WHERE id = $1
      RETURNING rating
    `;
    const { rows } = await db.query(query, [roomId]);
    return rows[0]?.rating || 5.0;
  },
};

module.exports = roomModel;

