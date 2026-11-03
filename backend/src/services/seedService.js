const bcrypt = require('bcryptjs');
const db = require('../config/db');

const seedDatabase = async () => {
  try {
    // 1. Create tables if they don't exist
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        username VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
        phone VARCHAR(30),
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS rooms (
        id SERIAL PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        room_type VARCHAR(50) NOT NULL CHECK (room_type IN ('standard', 'deluxe', 'suite', 'family', 'presidential')),
        description TEXT NOT NULL,
        price_per_night NUMERIC(10, 2) NOT NULL CHECK (price_per_night > 0),
        capacity INTEGER NOT NULL CHECK (capacity > 0),
        image_url TEXT NOT NULL,
        amenities TEXT[] DEFAULT '{}',
        status VARCHAR(30) DEFAULT 'available' CHECK (status IN ('available', 'maintenance')),
        rating NUMERIC(3, 2) DEFAULT 5.0,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
        check_in DATE NOT NULL,
        check_out DATE NOT NULL,
        guests_count INTEGER NOT NULL DEFAULT 1,
        total_price NUMERIC(10, 2) NOT NULL,
        status VARCHAR(30) DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
        payment_status VARCHAR(30) DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid')),
        special_requests TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS reviews (
        id SERIAL PRIMARY KEY,
        user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        room_id INTEGER NOT NULL REFERENCES rooms(id) ON DELETE CASCADE,
        rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
        comment TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // 2. Check users
    const usersRes = await db.query('SELECT COUNT(*) FROM users');
    if (parseInt(usersRes.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding initial users...');
      const adminPass = await bcrypt.hash('Admin123!', 10);
      const userPass = await bcrypt.hash('User123!', 10);

      await db.query(
        `INSERT INTO users (username, email, password_hash, role, phone) VALUES 
         ($1, $2, $3, $4, $5),
         ($6, $7, $8, $9, $10)`,
        [
          'Администратор', 'admin@hotel.by', adminPass, 'admin', '+375 (29) 111-22-33',
          'Кирилл Клиент', 'user@hotel.by', userPass, 'user', '+375 (29) 444-55-66',
        ]
      );
    }

    // 3. Check rooms
    const roomsRes = await db.query('SELECT COUNT(*) FROM rooms');
    if (parseInt(roomsRes.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding initial hotel rooms...');
      const sampleRooms = [
        {
          title: 'Стандартный номер с видом на парк',
          room_type: 'standard',
          description: 'Уютный светлый номер, оборудованный удобной двуспальной кроватью, рабочей зоной, кондиционером и собственной ванной комнатой. Идеально для деловых поездок и индивидуальных путешествий.',
          price_per_night: 120.00,
          capacity: 2,
          image_url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=800&q=80',
          amenities: ['Wi-Fi', 'Кондиционер', 'Телевизор', 'Мини-бар', 'Фен'],
          rating: 4.8,
        },
        {
          title: 'Улучшенный Делюкс с панорамным балконом',
          room_type: 'deluxe',
          description: 'Просторный номер повышенной комфортности с кроватью King-size, панорамными окнами и балконом с потрясающим видом на город. Включает бесплатный доступ в SPA-зону отеля.',
          price_per_night: 220.00,
          capacity: 2,
          image_url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
          amenities: ['Wi-Fi', 'Кондиционер', 'Smart TV', 'Джакузи', 'Мини-бар', 'Сейф', 'Халаты'],
          rating: 4.9,
        },
        {
          title: 'Семейный Люкс (Family Suite)',
          room_type: 'family',
          description: 'Двухкомнатный семейный номер, включающий спальню для родителей и уютную детскую зону. Оборудован мини-кухней, обеденным столом и двумя санузлами.',
          price_per_night: 290.00,
          capacity: 4,
          image_url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
          amenities: ['Wi-Fi', 'Кондиционер', 'Мини-кухня', '2 Ванные', 'Детская кроватка', 'Smart TV'],
          rating: 4.7,
        },
        {
          title: 'Представительский Люкс (Executive Suite)',
          room_type: 'suite',
          description: 'Роскошный представительский номер с просторной гостиной, отдельной спальней, мраморной ванной комнатой и премиальной аудиосистемой. Завтрак включен в стоимость.',
          price_per_night: 420.00,
          capacity: 3,
          image_url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=800&q=80',
          amenities: ['Wi-Fi', 'Кондиционер', 'Завтрак включен', 'Мраморная ванна', 'Бар', 'Кофемашина', 'Room-service 24/7'],
          rating: 5.0,
        },
        {
          title: 'Президентские апартаменты (Royal Penthouse)',
          room_type: 'presidential',
          description: 'Вершина комфорта на последнем этаже отеля: отдельная терраса с джакузи, персональный дворецкий, просторная столовая, каминная зона и приватный лифт.',
          price_per_night: 850.00,
          capacity: 4,
          image_url: 'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?auto=format&fit=crop&w=800&q=80',
          amenities: ['Персональный батлер', 'Терраса с джакузи', 'Камин', 'Премиум бар', 'Smart Home', 'Трансфер из аэропорта'],
          rating: 5.0,
        },
        {
          title: 'Уютный стандарт (Single Business)',
          room_type: 'standard',
          description: 'Компактный и функциональный одноместный номер с ортопедическим матрасом, быстрым интернетом и эргономичным рабочим креслом.',
          price_per_night: 95.00,
          capacity: 1,
          image_url: 'https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=800&q=80',
          amenities: ['Wi-Fi 500 Мбит/с', 'Рабочий стол', 'Кондиционер', 'Сейф', 'Чайная станция'],
          rating: 4.6,
        }
      ];

      for (const room of sampleRooms) {
        await db.query(
          `INSERT INTO rooms (title, room_type, description, price_per_night, capacity, image_url, amenities, rating)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [
            room.title,
            room.room_type,
            room.description,
            room.price_per_night,
            room.capacity,
            room.image_url,
            room.amenities,
            room.rating,
          ]
        );
      }
    }

    // 4. Sample reviews if empty
    const reviewsRes = await db.query('SELECT COUNT(*) FROM reviews');
    if (parseInt(reviewsRes.rows[0].count, 10) === 0) {
      console.log('🌱 Seeding initial sample reviews...');
      const firstRoom = (await db.query('SELECT id FROM rooms LIMIT 1')).rows[0];
      const secondRoom = (await db.query('SELECT id FROM rooms OFFSET 1 LIMIT 1')).rows[0];
      const normalUser = (await db.query("SELECT id FROM users WHERE role = 'user' LIMIT 1")).rows[0];

      if (firstRoom && normalUser) {
        await db.query(
          `INSERT INTO reviews (user_id, room_id, rating, comment) VALUES
           ($1, $2, 5, 'Превосходный сервис! Номер чистый, персонал вежливый. Обязательно вернусь снова.'),
           ($1, $3, 5, 'Вид из окна просто сказочный! Очень удобная кровать и вкусный завтрак.')`,
          [normalUser.id, firstRoom.id, secondRoom ? secondRoom.id : firstRoom.id]
        );
      }
    }

    console.log('✅ Database initialized and seed verified.');
  } catch (err) {
    console.error('❌ Error during database seeding:', err.message);
  }
};

module.exports = { seedDatabase };

