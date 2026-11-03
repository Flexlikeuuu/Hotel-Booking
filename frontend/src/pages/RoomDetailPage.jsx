import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useSocket } from '../context/SocketContext';
import BookingModal from '../components/BookingModal';
import { 
  Users, 
  Star, 
  Check, 
  ArrowLeft, 
  Calendar, 
  Send, 
  MessageSquare, 
  Trash2, 
  ShieldCheck 
} from 'lucide-react';

const RoomDetailPage = () => {
  const { id } = useParams();
  const { user, isAdmin } = useAuth();
  const { formatPrice } = useCurrency();
  const { addToast } = useSocket();

  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingModalOpen, setBookingModalOpen] = useState(false);

  // Review form
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchRoom = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/rooms/${id}`);
      if (res.data?.data) {
        setRoom(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching room details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoom();
  }, [id]);

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      addToast('Для добавления отзыва требуется авторизация', 'error');
      return;
    }

    try {
      setSubmittingReview(true);
      await api.post(`/rooms/${id}/reviews`, {
        rating: parseInt(rating, 10),
        comment,
      });

      addToast('Отзыв успешно опубликован!', 'success');
      setComment('');
      setRating(5);
      fetchRoom(); // Refresh reviews and average rating
    } catch (err) {
      addToast(err.response?.data?.message || 'Не удалось отправить отзыв', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (!window.confirm('Вы уверены, что хотите удалить этот отзыв?')) return;
    try {
      await api.delete(`/reviews/${reviewId}`);
      addToast('Отзыв удален', 'info');
      fetchRoom();
    } catch (err) {
      addToast(err.response?.data?.message || 'Ошибка удаления отзыва', 'error');
    }
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <div style={{ fontSize: '1.2rem', color: '#1e3a8a', fontWeight: 600 }}>Загрузка деталей номера...</div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="container" style={{ padding: '80px 0', textAlign: 'center' }}>
        <h2>Номер не найден</h2>
        <Link to="/rooms" className="btn btn-primary" style={{ marginTop: '16px' }}>
          Вернуться в каталог
        </Link>
      </div>
    );
  }

  return (
    <div style={{ padding: '30px 0 80px', background: 'var(--bg-main)' }}>
      <div className="container">
        {/* Back button */}
        <Link
          to="/rooms"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            color: '#64748b',
            marginBottom: '20px',
            fontWeight: 600,
            fontSize: '0.9rem',
          }}
        >
          <ArrowLeft size={16} /> Назад к списку номеров
        </Link>

        {/* Room Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '24px',
        }}>
          <div>
            <span className="badge badge-suite" style={{ marginBottom: '8px' }}>
              Категория: {room.room_type}
            </span>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.4rem', color: '#0f172a' }}>
              {room.title}
            </h1>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.85rem', color: '#64748b' }}>Стоимость за сутки:</div>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: '#1e3a8a' }}>
              {formatPrice(room.price_per_night)}
            </div>
          </div>
        </div>

        {/* Hero image and quick booking card */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: '2fr 1fr',
          gap: '30px',
          marginBottom: '40px',
        }} className="room-detail-grid">
          {/* Main Photo */}
          <div style={{
            borderRadius: 'var(--border-radius)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-md)',
            height: '420px',
            position: 'relative',
          }}>
            <img
              src={room.image_url}
              alt={room.title}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80';
              }}
            />
            <div style={{
              position: 'absolute',
              bottom: '16px',
              left: '16px',
              background: 'rgba(15, 23, 42, 0.8)',
              color: '#fbbf24',
              borderRadius: '9999px',
              padding: '6px 14px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              fontWeight: 700,
            }}>
              <Star size={16} fill="#fbbf24" color="#fbbf24" />
              <span>{parseFloat(room.rating).toFixed(1)} / 5.0 на основе отзывов</span>
            </div>
          </div>

          {/* Booking Action Card */}
          <div style={{
            background: 'white',
            borderRadius: 'var(--border-radius)',
            padding: '28px',
            boxShadow: 'var(--shadow-md)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', marginBottom: '14px' }}>Условия бронирования</h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#475569' }}>
                  <Users size={18} color="#1e3a8a" />
                  <span>Вместимость: <strong>до {room.capacity} гостей</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#475569' }}>
                  <Calendar size={18} color="#1e3a8a" />
                  <span>Заезд с 14:00, выезд до 12:00</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#475569' }}>
                  <ShieldCheck size={18} color="#16a34a" />
                  <span>Бесплатная отмена за 24 часа</span>
                </div>
              </div>

              <div style={{
                background: '#eff6ff',
                borderRadius: '8px',
                padding: '14px',
                fontSize: '0.88rem',
                color: '#1e40af',
                marginBottom: '20px',
              }}>
                ℹ️ Бронирование мгновенно подтверждается в системе. Вы сможете оплатить онлайн сразу или при заселении.
              </div>
            </div>

            <button
              onClick={() => setBookingModalOpen(true)}
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
            >
              Забронировать номер
            </button>
          </div>
        </div>

        {/* Room Description and Amenities */}
        <div style={{
          background: 'white',
          borderRadius: 'var(--border-radius)',
          padding: '32px',
          boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--border-color)',
          marginBottom: '40px',
        }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '16px' }}>Описание номера</h2>
          <p style={{ color: '#475569', fontSize: '1.05rem', lineHeight: 1.7, marginBottom: '28px' }}>
            {room.description}
          </p>

          <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Удобства и сервисы номера</h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '12px',
          }}>
            {room.amenities && room.amenities.map((item, idx) => (
              <div key={idx} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                background: '#f8fafc',
                borderRadius: '8px',
                color: '#334155',
                fontSize: '0.9rem',
                fontWeight: 500,
              }}>
                <Check size={16} color="#16a34a" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Reviews Section */}
        <div style={{
          background: 'white',
          borderRadius: 'var(--border-radius)',
          padding: '32px',
          boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--border-color)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
            <MessageSquare size={24} color="#1e3a8a" />
            <h2 style={{ fontSize: '1.5rem' }}>Отзывы гостей ({room.reviews?.length || 0})</h2>
          </div>

          {/* Add Review Form */}
          {user ? (
            <form onSubmit={handleReviewSubmit} style={{
              background: '#f8fafc',
              borderRadius: '10px',
              padding: '20px',
              border: '1px solid #e2e8f0',
              marginBottom: '32px',
            }}>
              <h4 style={{ fontSize: '1.05rem', marginBottom: '12px' }}>Оставить отзыв о проживании</h4>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px' }}>
                <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>Ваша оценка:</span>
                <div style={{ display: 'flex', gap: '4px' }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }}
                    >
                      <Star
                        size={22}
                        fill={star <= rating ? '#fbbf24' : 'none'}
                        color={star <= rating ? '#fbbf24' : '#cbd5e1'}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                rows={3}
                placeholder="Расскажите о ваших впечатлениях от проживания в этом номере..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                required
                style={{ marginBottom: '12px' }}
              />

              <button
                type="submit"
                className="btn btn-primary"
                disabled={submittingReview}
                style={{ gap: '6px' }}
              >
                <Send size={15} />
                {submittingReview ? 'Публикация...' : 'Отправить отзыв'}
              </button>
            </form>
          ) : (
            <div style={{
              background: '#f1f5f9',
              borderRadius: '8px',
              padding: '16px',
              marginBottom: '28px',
              textAlign: 'center',
            }}>
              <span>Чтобы оставить отзыв, пожалуйста, </span>
              <Link to="/login" style={{ color: '#1e3a8a', fontWeight: 700 }}>войдите в свой аккаунт</Link>.
            </div>
          )}

          {/* Reviews list */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {room.reviews && room.reviews.length > 0 ? (
              room.reviews.map((rev) => (
                <div key={rev.id} style={{
                  borderBottom: '1px solid #e2e8f0',
                  paddingBottom: '16px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '6px' }}>
                      <strong style={{ fontSize: '0.95rem' }}>{rev.username}</strong>
                      <div style={{ display: 'flex', gap: '2px' }}>
                        {Array.from({ length: 5 }, (_, i) => (
                          <Star
                            key={i}
                            size={14}
                            fill={i < rev.rating ? '#fbbf24' : 'none'}
                            color={i < rev.rating ? '#fbbf24' : '#cbd5e1'}
                          />
                        ))}
                      </div>
                      <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>
                        {new Date(rev.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p style={{ color: '#475569', fontSize: '0.9rem', lineHeight: 1.5 }}>
                      {rev.comment}
                    </p>
                  </div>

                  {(isAdmin || (user && user.id === rev.user_id)) && (
                    <button
                      onClick={() => handleDeleteReview(rev.id)}
                      title="Удалить отзыв"
                      style={{
                        background: 'none',
                        border: 'none',
                        color: '#ef4444',
                        cursor: 'pointer',
                        padding: '4px',
                      }}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))
            ) : (
              <p style={{ color: '#94a3b8', fontStyle: 'italic' }}>
                Пока нет отзывов для этого номера. Будьте первыми!
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Booking Modal */}
      <BookingModal
        room={room}
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        onSuccess={() => fetchRoom()}
      />

      <style>{`
        @media (max-width: 868px) {
          .room-detail-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default RoomDetailPage;

