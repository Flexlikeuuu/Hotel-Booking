const http = require('http');
const dotenv = require('dotenv');
const app = require('./app');
const { initSocket } = require('./config/socket');
const { seedDatabase } = require('./services/seedService');

dotenv.config();

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

initSocket(server);

const start = async () => {
  try {
    await seedDatabase();

    server.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
};

start();
