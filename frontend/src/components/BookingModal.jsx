import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useSocket } from '../context/SocketContext';
import api from '../api/axios';
import { X, Calendar, Users, Info, CheckCircle } from 'lucide-react';

const BookingModal = ({ room, isOpen, onClose, onSuccess }) => {
  const { user } = useAuth();
  const { formatPrice } = useCurrency();
  const { addToast } = useSocket();
  const navigate = useNavigate();

  // Helper for tomorrow and day after tomorrow default dates
  const todayStr = new Date().toISOString().split('T')[0];
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowStr = tomorrow.toISOString().split('T')[0];
  const dayAfter = new Date();
  dayAfter.setDate(dayAfter.getDate() + 3);
  const dayAfterStr = dayAfter.toISOString().split('T')[0];

  const [checkIn, setCheckIn] = useState(tomorrowStr);
  const [checkOut, setCheckOut] = useState(dayAfterStr);
  const [guestsCount, setGuestsCount] = useState(1);
  const [specialRequests, setSpecialRequests] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  if (!isOpen || !room) return null;

  // Calculate nights
  const checkInDate = new Date(checkIn);
  const checkOutDate = new Date(checkOut);
  const diffTime = checkOutDate - checkInDate;
  const nights = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  const totalPrice = (nights * parseFloat(room.price_per_night)).toFixed(2);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      addToast('Для бронирования номера необходимо войти в систему', 'info');
      onClose();
      navigate('/login');
      return;
    }

    if (nights <= 0) {
      setError('Дата выезда должна быть позже даты заезда');
      return;
    }

    try {
      setLoading(true);
      const res = await api.post('/bookings', {
        room_id: room.id,
        check_in: checkIn,
        check_out: checkOut,
        guests_count: parseInt(guestsCount, 10),
        special_requests: specialRequests,
      });

      addToast(`Номер "${room.title}" успешно забронирован!`, 'success');
      if (onSuccess) onSuccess(res.data.data);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Не удалось забронировать номер на указанные даты');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <span style={{ fontSize: '0.8rem', color: '#94a3b8', textTransform: 'uppercase', fontWeight: 600 }}>
              Оформление бронирования
            </span>
            <h2 style={{ fontSize: '1.25rem' }}>{room.title}</h2>
          </div>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {error && (
          <div style={{
            background: '#fee2e2',
            color: '#b91c1c',
            padding: '12px 14px',
            borderRadius: '6px',
            fontSize: '0.9rem',
            marginBottom: '18px',
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Dates row */}
          <div className="grid-2">
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Дата заезда
              </label>
              <input
                type="date"
                min={todayStr}
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
                Дата выезда
              </label>
              <input
                type="date"
                min={checkIn || todayStr}
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Guests count */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Количество гостей (максимум {room.capacity})
            </label>
            <select
              value={guestsCount}
              onChange={(e) => setGuestsCount(e.target.value)}
            >
              {Array.from({ length: room.capacity }, (_, i) => i + 1).map((num) => (
                <option key={num} value={num}>
                  {num} {num === 1 ? 'гость' : num < 5 ? 'гостя' : 'гостей'}
                </option>
              ))}
            </select>
          </div>

          {/* Wishes */}
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '6px' }}>
              Особые пожелания (необязательно)
            </label>
            <textarea
              rows={2}
              placeholder="Например: поздний заезд, дополнительное одеяло..."
              value={specialRequests}
              onChange={(e) => setSpecialRequests(e.target.value)}
            />
          </div>

          {/* Summary receipt box */}
          <div style={{
            background: '#f8fafc',
            border: '1px solid #e2e8f0',
            borderRadius: '8px',
            padding: '14px 16px',
            marginTop: '6px',
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '6px' }}>
              <span style={{ color: '#64748b' }}>Цена за ночь:</span>
              <span>{formatPrice(room.price_per_night)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '6px' }}>
              <span style={{ color: '#64748b' }}>Количество ночей:</span>
              <span style={{ fontWeight: 600 }}>{nights}</span>
            </div>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '1.1rem',
              fontWeight: 700,
              paddingTop: '8px',
              borderTop: '1px solid #e2e8f0',
              color: '#1e3a8a',
            }}>
              <span>Итого к оплате:</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>
          </div>

          {/* Buttons */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
            <button
              type="button"
              className="btn btn-outline"
              style={{ flex: 1 }}
              onClick={onClose}
              disabled={loading}
            >
              Отмена
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              style={{ flex: 2 }}
              disabled={loading || nights <= 0}
            >
              {loading ? 'Проверка доступности...' : 'Подтвердить бронь'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingModal;

