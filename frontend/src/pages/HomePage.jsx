import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import RoomCard from '../components/RoomCard';
import BookingModal from '../components/BookingModal';
import { 
  Sparkles, 
  Search, 
  Calendar, 
  Coffee, 
  Wifi, 
  ShieldCheck, 
  Award, 
  Waves,
  ArrowRight
} from 'lucide-react';

const HomePage = () => {
  const [featuredRooms, setFeaturedRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [roomType, setRoomType] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const res = await api.get('/rooms?limit=3&sortBy=rating&sortOrder=DESC');
        if (res.data?.data?.rooms) {
          setFeaturedRooms(res.data.data.rooms);
        }
      } catch (err) {
        console.error('Failed to load featured rooms:', err);
      }
    };
    fetchRooms();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.append('search', searchQuery);
    if (roomType) params.append('type', roomType);
    navigate(`/rooms?${params.toString()}`);
  };

  const handleBookNow = (room) => {
    setSelectedRoom(room);
    setBookingModalOpen(true);
  };

  return (
    <div>
      {/* Hero Section */}
      <section style={{
        position: 'relative',
        background: 'linear-gradient(rgba(15, 23, 42, 0.72), rgba(30, 58, 138, 0.78)), url(https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1920&q=80)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: 'white',
        padding: '110px 0 130px',
        textAlign: 'center',
      }}>
        <div className="container" style={{ maxWidth: '860px' }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            background: 'rgba(217, 119, 6, 0.3)',
            border: '1px solid #d97706',
            color: '#fef3c7',
            padding: '6px 16px',
            borderRadius: '9999px',
            fontSize: '0.85rem',
            fontWeight: 600,
            marginBottom: '24px',
          }}>
            <Sparkles size={16} color="#fbbf24" />
            <span>Премиальный отдых и европейский комфорт</span>
          </div>

          <h1 style={{
            fontFamily: 'Playfair Display, serif',
            fontSize: 'clamp(2.3rem, 5vw, 3.8rem)',
            fontWeight: 700,
            lineHeight: 1.15,
            marginBottom: '20px',
            color: '#ffffff',
          }}>
            Автоматизация бронирования номеров в отеле Grand Palace
          </h1>

          <p style={{
            fontSize: 'clamp(1rem, 2vw, 1.25rem)',
            color: '#e2e8f0',
            marginBottom: '40px',
            lineHeight: 1.6,
          }}>
            Выберите подходящий номер, узнайте актуальные тарифы в любой валюте и забронируйте комфортабельный отдых за 1 минуту.
          </p>

          {/* Search Box */}
          <form
            onSubmit={handleSearch}
            style={{
              background: 'white',
              borderRadius: '16px',
              padding: '12px 16px',
              boxShadow: '0 20px 30px rgba(0, 0, 0, 0.25)',
              display: 'flex',
              gap: '12px',
              alignItems: 'center',
              flexWrap: 'wrap',
            }}
          >
            <div style={{ flex: 2, minWidth: '200px' }}>
              <input
                type="text"
                placeholder="Поиск по названию или описанию..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ border: 'none', background: '#f8fafc' }}
              />
            </div>

            <div style={{ flex: 1, minWidth: '160px' }}>
              <select
                value={roomType}
                onChange={(e) => setRoomType(e.target.value)}
                style={{ border: 'none', background: '#f8fafc' }}
              >
                <option value="">Все категории номеров</option>
                <option value="standard">Стандарт</option>
                <option value="deluxe">Делюкс</option>
                <option value="suite">Люкс</option>
                <option value="family">Семейный</option>
                <option value="presidential">Президентский</option>
              </select>
            </div>

            <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px' }}>
              <Search size={18} />
              <span>Найти номер</span>
            </button>
          </form>
        </div>
      </section>

      {/* Benefits Section */}
      <section style={{ padding: '70px 0', background: 'white' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '50px' }}>
            <span style={{ color: '#d97706', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
              Почему гости выбирают нас
            </span>
            <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', marginTop: '6px' }}>
              Безупречный сервис в каждой детали
            </h2>
          </div>

          <div className="grid-4">
            <div style={{
              padding: '30px 20px',
              borderRadius: '14px',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              textAlign: 'center',
            }}>
              <div style={{
                background: '#eff6ff',
                width: '54px',
                height: '54px',
                borderRadius: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
                color: '#1e3a8a',
              }}>
                <ShieldCheck size={28} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Гарантия брони</h3>
              <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
                Мгновенное подтверждение в реальном времени через WebSockets без очередей.
              </p>
            </div>

            <div style={{
              padding: '30px 20px',
              borderRadius: '14px',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              textAlign: 'center',
            }}>
              <div style={{
                background: '#eff6ff',
                width: '54px',
                height: '54px',
                borderRadius: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
                color: '#1e3a8a',
              }}>
                <Waves size={28} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>SPA и Бассейн</h3>
              <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
                Полноценная гидротермальная зона, финская сауна и хаммам для гостей номеров делюкс.
              </p>
            </div>

            <div style={{
              padding: '30px 20px',
              borderRadius: '14px',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              textAlign: 'center',
            }}>
              <div style={{
                background: '#eff6ff',
                width: '54px',
                height: '54px',
                borderRadius: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
                color: '#1e3a8a',
              }}>
                <Coffee size={28} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Ресторан & Завтраки</h3>
              <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
                Авторская кухня от шеф-повара и богатый шведский стол каждое утро.
              </p>
            </div>

            <div style={{
              padding: '30px 20px',
              borderRadius: '14px',
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              textAlign: 'center',
            }}>
              <div style={{
                background: '#eff6ff',
                width: '54px',
                height: '54px',
                borderRadius: '12px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '16px',
                color: '#1e3a8a',
              }}>
                <Award size={28} />
              </div>
              <h3 style={{ fontSize: '1.1rem', marginBottom: '8px' }}>Лучшие цены</h3>
              <p style={{ fontSize: '0.88rem', color: '#64748b' }}>
                Прямое онлайн-бронирование без комиссий и скрытых платежей туроператоров.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Rooms */}
      <section style={{ padding: '80px 0', background: 'var(--bg-main)' }}>
        <div className="container">
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            marginBottom: '40px',
            flexWrap: 'wrap',
            gap: '16px',
          }}>
            <div>
              <span style={{ color: '#d97706', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
                Популярные варианты
              </span>
              <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', marginTop: '6px' }}>
                Рекомендуемые номера
              </h2>
            </div>
            <Link to="/rooms" className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>Смотреть все номера</span>
              <ArrowRight size={16} />
            </Link>
          </div>

          <div className="grid-3">
            {featuredRooms.map((room) => (
              <RoomCard
                key={room.id}
                room={room}
                onBookNow={handleBookNow}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Booking Modal */}
      <BookingModal
        room={selectedRoom}
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        onSuccess={() => navigate('/my-bookings')}
      />
    </div>
  );
};

export default HomePage;

