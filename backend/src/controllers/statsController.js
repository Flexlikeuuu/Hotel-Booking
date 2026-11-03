const db = require('../config/db');

const getDashboardStats = async (req, res, next) => {
  try {
    // 1. Overall counters
    const usersCountRes = await db.query("SELECT COUNT(*) FROM users WHERE role = 'user'");
    const roomsCountRes = await db.query('SELECT COUNT(*) FROM rooms');
    const bookingsCountRes = await db.query('SELECT COUNT(*) FROM bookings');

    // 2. Total revenue from completed or paid bookings
    const revenueRes = await db.query(`
      SELECT COALESCE(SUM(total_price), 0) AS total_revenue
      FROM bookings
      WHERE payment_status = 'paid' OR status = 'confirmed' OR status = 'completed'
    `);

    // 3. Status breakdown
    const statusBreakdownRes = await db.query(`
      SELECT status, COUNT(*) AS count
      FROM bookings
      GROUP BY status
    `);

    // 4. Most popular rooms
    const popularRoomsRes = await db.query(`
      SELECT r.id, r.title, r.room_type, r.price_per_night, COUNT(b.id) AS bookings_count
      FROM rooms r
      LEFT JOIN bookings b ON r.id = b.room_id
      GROUP BY r.id
      ORDER BY bookings_count DESC
      LIMIT 5
    `);

    // 5. Recent 5 bookings
    const recentBookingsRes = await db.query(`
      SELECT b.id, b.check_in, b.check_out, b.total_price, b.status, b.created_at,
             u.username, r.title AS room_title
      FROM bookings b
      JOIN users u ON b.user_id = u.id
      JOIN rooms r ON b.room_id = r.id
      ORDER BY b.created_at DESC
      LIMIT 5
    `);

    res.json({
      success: true,
      data: {
        totalUsers: parseInt(usersCountRes.rows[0].count, 10),
        totalRooms: parseInt(roomsCountRes.rows[0].count, 10),
        totalBookings: parseInt(bookingsCountRes.rows[0].count, 10),
        totalRevenue: parseFloat(revenueRes.rows[0].total_revenue),
        statusBreakdown: statusBreakdownRes.rows.reduce((acc, row) => {
          acc[row.status] = parseInt(row.count, 10);
          return acc;
        }, {}),
        popularRooms: popularRoomsRes.rows,
        recentBookings: recentBookingsRes.rows,
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getDashboardStats };

