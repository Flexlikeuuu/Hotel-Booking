import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useCurrency } from '../context/CurrencyContext';
import { useSocket } from '../context/SocketContext';
import PaymentModal from '../components/PaymentModal';
import { Calendar, CreditCard, Ban, Hotel, AlertCircle, Clock } from 'lucide-react';

const MyBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const { formatPrice } = useCurrency();
  const { addToast } = useSocket();

  // Payment modal state
  const [selectedBookingForPayment, setSelectedBookingForPayment] = useState(null);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await api.get('/bookings/my');
      if (res.data?.data) {
        setBookings(res.data.data);
      }
    } catch (err) {
      console.error('Failed to fetch user bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm(`Вы уверены, что хотите отменить бронирование #${bookingId}?`)) return;

    try {
      await api.put(`/bookings/${bookingId}/status`, { status: 'cancelled' });
      addToast(`Бронирование #${bookingId} отменено`, 'info');
      fetchBookings();
    } catch (err) {
      addToast(err.response?.data?.message || 'Ошибка отмены бронирования', 'error');
    }
  };

  const handlePayClick = (booking) => {
    setSelectedBookingForPayment(booking);
    setPaymentModalOpen(true);
  };

  const handlePaymentSuccess = () => {
    fetchBookings();
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'confirmed':
        return <span className="badge badge-confirmed">Подтверждено</span>;
      case 'cancelled':
        return <span className="badge badge-cancelled">Отменено</span>;
      case 'completed':
        return <span className="badge badge-completed">Завершено</span>;
      default:
        return <span className="badge badge-pending">В ожидании</span>;
    }
  };

  return (
    <div style={{ padding: '40px 0 80px', background: 'var(--bg-main)' }}>
      <div className="container">
        <div style={{ marginBottom: '32px' }}>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.4rem', marginBottom: '8px' }}>
            Мои бронирования
          </h1>
          <p style={{ color: '#64748b' }}>
            История ваших резерваций, статусы и онлайн-оплата
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <div style={{ fontSize: '1.2rem', color: '#1e3a8a', fontWeight: 600 }}>Загрузка бронирований...</div>
          </div>
        ) : bookings.length === 0 ? (
          <div style={{
            background: 'white',
            borderRadius: 'var(--border-radius)',
            padding: '60px 20px',
            textAlign: 'center',
            border: '1px solid var(--border-color)',
          }}>
            <Calendar size={48} color="#94a3b8" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.3rem', marginBottom: '8px' }}>У вас пока нет активных бронирований</h3>
            <p style={{ color: '#64748b', marginBottom: '20px' }}>
              Выберите лучший номер из нашего каталога и наслаждайтесь комфортом.
            </p>
            <Link to="/rooms" className="btn btn-primary">
              Перейти к номерам
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {bookings.map((b) => (
              <div
                key={b.id}
                style={{
                  background: 'white',
                  borderRadius: 'var(--border-radius)',
                  padding: '24px',
                  boxShadow: 'var(--shadow-sm)',
                  border: '1px solid var(--border-color)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '20px',
                }}
              >
                {/* Left side: Room info and dates */}
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center', minWidth: '280px' }}>
                  <img
                    src={b.room_image}
                    alt={b.room_title}
                    style={{
                      width: '100px',
                      height: '80px',
                      borderRadius: '8px',
                      objectFit: 'cover',
                    }}
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=300&q=80';
                    }}
                  />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#1e3a8a' }}>
                        Бронь #{b.id}
                      </span>
                      {getStatusBadge(b.status)}
                      {b.payment_status === 'paid' ? (
                        <span className="badge badge-paid">Оплачено</span>
                      ) : (
                        <span className="badge badge-unpaid">Не оплачено</span>
                      )}
                    </div>

                    <h3 style={{ fontSize: '1.15rem', marginBottom: '4px' }}>
                      {b.room_title}
                    </h3>

                    <div style={{ fontSize: '0.88rem', color: '#64748b', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                      <span><strong>Заезд:</strong> {new Date(b.check_in).toLocaleDateString()}</span>
                      <span><strong>Выезд:</strong> {new Date(b.check_out).toLocaleDateString()}</span>
                      <span><strong>Гостей:</strong> {b.guests_count}</span>
                    </div>

                    {b.special_requests && (
                      <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '4px', fontStyle: 'italic' }}>
                        Пожелания: "{b.special_requests}"
                      </div>
                    )}
                  </div>
                </div>

                {/* Right side: Price and Action buttons */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap' }}>
                  <div style={{ textAlign: 'right', minWidth: '120px' }}>
                    <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>Общая сумма:</div>
                    <div style={{ fontSize: '1.35rem', fontWeight: 700, color: '#1e3a8a' }}>
                      {formatPrice(b.total_price)}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    {b.payment_status !== 'paid' && b.status !== 'cancelled' && (
                      <button
                        onClick={() => handlePayClick(b)}
                        className="btn btn-primary btn-sm"
                        style={{ gap: '6px' }}
                      >
                        <CreditCard size={15} /> Оплатить
                      </button>
                    )}

                    {b.status !== 'cancelled' && b.status !== 'completed' && (
                      <button
                        onClick={() => handleCancelBooking(b.id)}
                        className="btn btn-outline btn-sm"
                        style={{ color: '#dc2626', borderColor: '#fca5a5', gap: '4px' }}
                      >
                        <Ban size={15} /> Отменить
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payment Modal */}
      <PaymentModal
        booking={selectedBookingForPayment}
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        onPaymentSuccess={handlePaymentSuccess}
      />
    </div>
  );
};

export default MyBookingsPage;

