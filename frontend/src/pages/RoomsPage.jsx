import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import RoomCard from '../components/RoomCard';
import BookingModal from '../components/BookingModal';
import { Search, Filter, RotateCcw, ArrowUpDown, SlidersHorizontal } from 'lucide-react';

const RoomsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filters state initialized from URL query params
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [roomType, setRoomType] = useState(searchParams.get('type') || '');
  const [capacity, setCapacity] = useState(searchParams.get('capacity') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [sortBy, setSortBy] = useState('price_per_night');
  const [sortOrder, setSortOrder] = useState('ASC');
  const [page, setPage] = useState(1);

  // Booking Modal
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const params = {
        page,
        limit: 9,
        search,
        room_type: roomType,
        capacity,
        minPrice,
        maxPrice,
        sortBy,
        sortOrder,
      };

      const res = await api.get('/rooms', { params });
      if (res.data?.data) {
        setRooms(res.data.data.rooms);
        setTotal(res.data.data.total);
        setTotalPages(res.data.data.totalPages);
      }
    } catch (err) {
      console.error('Failed to fetch rooms:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [page, roomType, capacity, sortBy, sortOrder]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchRooms();
  };

  const handleResetFilters = () => {
    setSearch('');
    setRoomType('');
    setCapacity('');
    setMinPrice('');
    setMaxPrice('');
    setSortBy('price_per_night');
    setSortOrder('ASC');
    setPage(1);
    setSearchParams({});
  };

  const handleBookNow = (room) => {
    setSelectedRoom(room);
    setBookingModalOpen(true);
  };

  return (
    <div style={{ padding: '40px 0 80px', background: 'var(--bg-main)' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.4rem', marginBottom: '8px' }}>
            Каталог гостиничных номеров
          </h1>
          <p style={{ color: '#64748b' }}>
            Найдено {total} {total === 1 ? 'номер' : total < 5 ? 'номера' : 'номеров'}, готовых к бронированию
          </p>
        </div>

        {/* Filters and Search Bar Container */}
        <div style={{
          background: 'white',
          borderRadius: 'var(--border-radius)',
          padding: '24px',
          boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--border-color)',
          marginBottom: '36px',
        }}>
          <form onSubmit={handleSearchSubmit}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '16px',
              marginBottom: '18px',
            }}>
              {/* Search text */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Поиск
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="Название, вид, удобства..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
              </div>

              {/* Room Type */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Категория
                </label>
                <select value={roomType} onChange={(e) => setRoomType(e.target.value)}>
                  <option value="">Все категории</option>
                  <option value="standard">Стандартный</option>
                  <option value="deluxe">Делюкс</option>
                  <option value="suite">Люкс</option>
                  <option value="family">Семейный</option>
                  <option value="presidential">Президентский</option>
                </select>
              </div>

              {/* Capacity */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Вместимость
                </label>
                <select value={capacity} onChange={(e) => setCapacity(e.target.value)}>
                  <option value="">Любая</option>
                  <option value="1">От 1 гостя</option>
                  <option value="2">От 2 гостей</option>
                  <option value="3">От 3 гостей</option>
                  <option value="4">От 4 гостей</option>
                </select>
              </div>

              {/* Min Price */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Цена от ($)
                </label>
                <input
                  type="number"
                  placeholder="От"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                />
              </div>

              {/* Max Price */}
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                  Цена до ($)
                </label>
                <input
                  type="number"
                  placeholder="До"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                />
              </div>
            </div>

            {/* Sorting & Action buttons */}
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px',
              paddingTop: '16px',
              borderTop: '1px solid var(--border-color)',
            }}>
              {/* Sort controls */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <ArrowUpDown size={15} /> Сортировка:
                </span>
                <select
                  value={`${sortBy}_${sortOrder}`}
                  onChange={(e) => {
                    const [field, order] = e.target.value.split('_');
                    setSortBy(field);
                    setSortOrder(order);
                  }}
                  style={{ width: 'auto', padding: '6px 12px' }}
                >
                  <option value="price_per_night_ASC">Сначала недорогие</option>
                  <option value="price_per_night_DESC">Сначала премиум</option>
                  <option value="rating_DESC">По рейтингу отзывов</option>
                  <option value="capacity_DESC">По вместимости</option>
                </select>
              </div>

              {/* Buttons */}
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={handleResetFilters} className="btn btn-outline btn-sm">
                  <RotateCcw size={15} /> Сброс
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  <Search size={15} /> Применить
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Room Cards Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div style={{ fontSize: '1.2rem', color: '#1e3a8a', fontWeight: 600 }}>Загрузка номеров...</div>
          </div>
        ) : rooms.length === 0 ? (
          <div style={{
            background: 'white',
            borderRadius: 'var(--border-radius)',
            padding: '60px 20px',
            textAlign: 'center',
            border: '1px solid var(--border-color)',
          }}>
            <SlidersHorizontal size={48} color="#94a3b8" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>Номеров по вашему запросу не найдено</h3>
            <p style={{ color: '#64748b', marginBottom: '20px' }}>
              Попробуйте смягчить критерии поиска или сбросить фильтры.
            </p>
            <button onClick={handleResetFilters} className="btn btn-primary">
              Сбросить все фильтры
            </button>
          </div>
        ) : (
          <>
            <div className="grid-3">
              {rooms.map((room) => (
                <RoomCard
                  key={room.id}
                  room={room}
                  onBookNow={handleBookNow}
                />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '40px',
              }}>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    style={{
                      padding: '8px 16px',
                      borderRadius: '6px',
                      fontWeight: 600,
                      background: page === p ? '#1e3a8a' : 'white',
                      color: page === p ? 'white' : '#1e3a8a',
                      border: '1px solid #1e3a8a',
                      cursor: 'pointer',
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {/* Booking Modal */}
      <BookingModal
        room={selectedRoom}
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        onSuccess={() => fetchRooms()}
      />
    </div>
  );
};

export default RoomsPage;

