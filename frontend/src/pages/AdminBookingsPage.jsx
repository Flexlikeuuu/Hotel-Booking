import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useCurrency } from '../context/CurrencyContext';
import { useSocket } from '../context/SocketContext';
import { 
  Calendar, 
  CheckCircle2, 
  XCircle, 
  Trash2, 
  Clock, 
  User, 
  Mail, 
  Phone,
  Filter,
  Check
} from 'lucide-react';

const AdminBookingsPage = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('DESC');

  const { formatPrice } = useCurrency();
  const { addToast } = useSocket();

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const params = {
        status: statusFilter,
        sortBy,
        sortOrder,
      };
      const res = await api.get('/bookings', { params });
      if (res.data?.data) {
        setBookings(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [statusFilter, sortBy, sortOrder]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await api.put(`/bookings/${id}/status`, { status: newStatus });
      addToast(`Статус бронирования #${id} успешно изменен на "${newStatus}"`, 'success');
      fetchBookings();
    } catch (err) {
      addToast(err.response?.data?.message || 'Ошибка обновления статуса', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm(`Вы уверены, что хотите безвозвратно удалить бронирование #${id}?`)) return;

    try {
      await api.delete(`/bookings/${id}`);
      addToast(`Бронирование #${id} удалено`, 'info');
      fetchBookings();
    } catch (err) {
      addToast(err.response?.data?.message || 'Ошибка удаления', 'error');
    }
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
        {/* Header */}
        <div style={{ marginBottom: '30px' }}>
          <span style={{ color: '#d97706', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase' }}>
            Панель администратора
          </span>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', marginBottom: '8px' }}>
            Все бронирования отеля
          </h1>
          <p style={{ color: '#64748b' }}>
            Мониторинг заказов, подтверждение броней и обработка запросов гостей
          </p>
        </div>

        {/* Filter bar */}
        <div style={{
          background: 'white',
          borderRadius: 'var(--border-radius)',
          padding: '18px 24px',
          boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--border-color)',
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
        }}>
          {/* Status buttons */}
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'Все' },
              { id: 'pending', label: 'В ожидании' },
              { id: 'confirmed', label: 'Подтвержденные' },
              { id: 'completed', label: 'Завершенные' },
              { id: 'cancelled', label: 'Отмененные' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                style={{
                  padding: '6px 14px',
                  borderRadius: '20px',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  background: statusFilter === tab.id ? '#1e3a8a' : '#f1f5f9',
                  color: statusFilter === tab.id ? 'white' : '#475569',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Sort order */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Сортировать:</span>
            <select
              value={`${sortBy}_${sortOrder}`}
              onChange={(e) => {
                const [sb, so] = e.target.value.split('_');
                setSortBy(sb);
                setSortOrder(so);
              }}
              style={{ width: 'auto', padding: '6px 12px' }}
            >
              <option value="created_at_DESC">Сначала новые</option>
              <option value="created_at_ASC">Сначала старые</option>
              <option value="check_in_ASC">По дате заезда (ближайшие)</option>
              <option value="total_price_DESC">По сумме (убывание)</option>
            </select>
          </div>
        </div>

        {/* Bookings Table */}
        <div style={{
          background: 'white',
          borderRadius: 'var(--border-radius)',
          boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--border-color)',
          overflowX: 'auto',
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '850px' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border-color)', fontSize: '0.85rem', color: '#64748b' }}>
                <th style={{ padding: '16px 20px' }}>ID / Номер</th>
                <th style={{ padding: '16px 20px' }}>Гость</th>
                <th style={{ padding: '16px 20px' }}>Даты проживания</th>
                <th style={{ padding: '16px 20px' }}>Сумма и оплата</th>
                <th style={{ padding: '16px 20px' }}>Статус</th>
                <th style={{ padding: '16px 20px', textAlign: 'right' }}>Действия</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px' }}>
                    Загрузка бронирований...
                  </td>
                </tr>
              ) : bookings.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                    Бронирований в данной категории не найдено
                  </td>
                </tr>
              ) : (
                bookings.map((b) => (
                  <tr key={b.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontWeight: 700, color: '#1e3a8a' }}>#{b.id}</div>
                      <div style={{ fontSize: '0.9rem', fontWeight: 600 }}>{b.room_title}</div>
                      <span className={`badge badge-${b.room_type}`} style={{ marginTop: '2px' }}>
                        {b.room_type}
                      </span>
                    </td>

                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{b.username}</div>
                      <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{b.email}</div>
                      {b.phone && <div style={{ fontSize: '0.8rem', color: '#64748b' }}>{b.phone}</div>}
                    </td>

                    <td style={{ padding: '14px 20px', fontSize: '0.88rem' }}>
                      <div><strong>Заезд:</strong> {new Date(b.check_in).toLocaleDateString()}</div>
                      <div><strong>Выезд:</strong> {new Date(b.check_out).toLocaleDateString()}</div>
                      <div style={{ color: '#64748b', fontSize: '0.8rem' }}>Гостей: {b.guests_count}</div>
                    </td>

                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontWeight: 700, color: '#1e3a8a', fontSize: '1.05rem' }}>
                        {formatPrice(b.total_price)}
                      </div>
                      {b.payment_status === 'paid' ? (
                        <span className="badge badge-paid">Оплачено</span>
                      ) : (
                        <span className="badge badge-unpaid">Не оплачено</span>
                      )}
                    </td>

                    <td style={{ padding: '14px 20px' }}>
                      {getStatusBadge(b.status)}
                    </td>

                    <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        {b.status === 'pending' && (
                          <button
                            onClick={() => handleStatusChange(b.id, 'confirmed')}
                            className="btn btn-outline btn-sm"
                            style={{ color: '#16a34a', borderColor: '#86efac' }}
                            title="Подтвердить бронирование"
                          >
                            <Check size={15} /> Подтвердить
                          </button>
                        )}

                        {b.status === 'confirmed' && (
                          <button
                            onClick={() => handleStatusChange(b.id, 'completed')}
                            className="btn btn-outline btn-sm"
                            style={{ color: '#0284c7', borderColor: '#7dd3fc' }}
                            title="Завершить проживание"
                          >
                            Завершить
                          </button>
                        )}

                        {b.status !== 'cancelled' && (
                          <button
                            onClick={() => handleStatusChange(b.id, 'cancelled')}
                            className="btn btn-outline btn-sm"
                            style={{ color: '#dc2626', borderColor: '#fca5a5' }}
                            title="Отменить бронь"
                          >
                            <XCircle size={15} />
                          </button>
                        )}

                        <button
                          onClick={() => handleDelete(b.id)}
                          className="btn btn-outline btn-sm"
                          style={{ borderColor: '#e2e8f0' }}
                          title="Удалить запись"
                        >
                          <Trash2 size={15} color="#94a3b8" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminBookingsPage;

