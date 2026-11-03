const http = require('http');
const dotenv = require('dotenv');
const app = require('./app');
const { initSocket } = require('./config/socket');
const { seedDatabase } = require('./services/seedService');

dotenv.config();

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

// Initialize WebSockets
initSocket(server);

// Start server and initialize database tables/seed
const start = async () => {
  try {
    await seedDatabase();

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Hotel Booking Server running on http://localhost:${PORT}`);
      console.log(`📡 WebSockets listening for real-time notifications`);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err.message);
    process.exit(1);
  }
};

start();

