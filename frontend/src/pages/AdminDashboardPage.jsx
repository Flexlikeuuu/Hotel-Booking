import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useCurrency } from '../context/CurrencyContext';
import { 
  DollarSign, 
  Calendar, 
  Users, 
  Hotel, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  XCircle 
} from 'lucide-react';

const AdminDashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { formatPrice } = useCurrency();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const res = await api.get('/stats/dashboard');
        if (res.data?.data) {
          setStats(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load dashboard stats:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0' }}>
        <div style={{ fontSize: '1.2rem', color: '#1e3a8a', fontWeight: 600 }}>Загрузка аналитических данных...</div>
      </div>
    );
  }

  if (!stats) return null;

  return (
    <div style={{ padding: '40px 0 80px', background: 'var(--bg-main)' }}>
      <div className="container">
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <span style={{ color: '#d97706', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase' }}>
            Аналитика и отчетность
          </span>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem', marginBottom: '8px' }}>
            Дашборд эффективности отеля
          </h1>
          <p style={{ color: '#64748b' }}>
            Сводные финансовые показатели, статистика загрузки и статус резерваций
          </p>
        </div>

        {/* 4 Metric KPI Cards */}
        <div className="grid-4" style={{ marginBottom: '32px' }}>
          {/* Card 1: Revenue */}
          <div style={{
            background: 'white',
            borderRadius: 'var(--border-radius)',
            padding: '24px',
            boxShadow: 'var(--shadow-sm)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
          }}>
            <div style={{
              background: '#dcfce7',
              color: '#16a34a',
              width: '54px',
              height: '54px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <DollarSign size={28} />
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Общая выручка</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>
                {formatPrice(stats.totalRevenue)}
              </div>
            </div>
          </div>

          {/* Card 2: Total Bookings */}
          <div style={{
            background: 'white',
            borderRadius: 'var(--border-radius)',
            padding: '24px',
            boxShadow: 'var(--shadow-sm)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
          }}>
            <div style={{
              background: '#eff6ff',
              color: '#1e3a8a',
              width: '54px',
              height: '54px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Calendar size={28} />
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Всего бронирований</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>
                {stats.totalBookings}
              </div>
            </div>
          </div>

          {/* Card 3: Total Clients */}
          <div style={{
            background: 'white',
            borderRadius: 'var(--border-radius)',
            padding: '24px',
            boxShadow: 'var(--shadow-sm)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
          }}>
            <div style={{
              background: '#fef3c7',
              color: '#d97706',
              width: '54px',
              height: '54px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Users size={28} />
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Клиентская база</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>
                {stats.totalUsers} чел.
              </div>
            </div>
          </div>

          {/* Card 4: Total Rooms */}
          <div style={{
            background: 'white',
            borderRadius: 'var(--border-radius)',
            padding: '24px',
            boxShadow: 'var(--shadow-sm)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            alignItems: 'center',
            gap: '18px',
          }}>
            <div style={{
              background: '#f1f5f9',
              color: '#475569',
              width: '54px',
              height: '54px',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Hotel size={28} />
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Номерной фонд</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0f172a' }}>
                {stats.totalRooms} номеров
              </div>
            </div>
          </div>
        </div>

        {/* Breakdown and Popular Rooms Grid */}
        <div className="grid-2" style={{ marginBottom: '32px' }}>
          {/* Status Breakdown Box */}
          <div style={{
            background: 'white',
            borderRadius: 'var(--border-radius)',
            padding: '28px',
            boxShadow: 'var(--shadow-sm)',
            border: '1px solid var(--border-color)',
          }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>Статусы бронирований</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Clock size={18} color="#d97706" />
                  <span>В ожидании подтверждения:</span>
                </div>
                <span className="badge badge-pending">
                  {stats.statusBreakdown?.pending || 0}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={18} color="#16a34a" />
                  <span>Подтвержденные (активные):</span>
                </div>
                <span className="badge badge-confirmed">
                  {stats.statusBreakdown?.confirmed || 0}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <CheckCircle2 size={18} color="#0284c7" />
                  <span>Успешно завершенные:</span>
                </div>
                <span className="badge badge-completed">
                  {stats.statusBreakdown?.completed || 0}
                </span>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <XCircle size={18} color="#dc2626" />
                  <span>Отмененные:</span>
                </div>
                <span className="badge badge-cancelled">
                  {stats.statusBreakdown?.cancelled || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Top Popular Rooms */}
          <div style={{
            background: 'white',
            borderRadius: 'var(--border-radius)',
            padding: '28px',
            boxShadow: 'var(--shadow-sm)',
            border: '1px solid var(--border-color)',
          }}>
            <h3 style={{ fontSize: '1.2rem', marginBottom: '20px' }}>Самые востребованные номера</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {stats.popularRooms && stats.popularRooms.map((room, idx) => (
                <div key={room.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '10px 14px',
                  background: '#f8fafc',
                  borderRadius: '8px',
                  border: '1px solid #f1f5f9',
                }}>
                  <div>
                    <span style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                      {idx + 1}. {room.title}
                    </span>
                    <div style={{ fontSize: '0.8rem', color: '#64748b' }}>
                      Категория: {room.room_type} • {formatPrice(room.price_per_night)}/ночь
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontWeight: 700, color: '#1e3a8a' }}>
                      {room.bookings_count} броней
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Bookings List */}
        <div style={{
          background: 'white',
          borderRadius: 'var(--border-radius)',
          padding: '28px',
          boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--border-color)',
        }}>
          <h3 style={{ fontSize: '1.2rem', marginBottom: '16px' }}>Последние совершенные бронирования</h3>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '600px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: '0.85rem' }}>
                  <th style={{ padding: '12px' }}>ID</th>
                  <th style={{ padding: '12px' }}>Гость</th>
                  <th style={{ padding: '12px' }}>Номер</th>
                  <th style={{ padding: '12px' }}>Даты</th>
                  <th style={{ padding: '12px' }}>Сумма</th>
                  <th style={{ padding: '12px' }}>Статус</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentBookings && stats.recentBookings.map((b) => (
                  <tr key={b.id} style={{ borderBottom: '1px solid #f8fafc', fontSize: '0.9rem' }}>
                    <td style={{ padding: '12px', fontWeight: 700, color: '#1e3a8a' }}>#{b.id}</td>
                    <td style={{ padding: '12px' }}>{b.username}</td>
                    <td style={{ padding: '12px' }}>{b.room_title}</td>
                    <td style={{ padding: '12px', color: '#64748b' }}>
                      {new Date(b.check_in).toLocaleDateString()} - {new Date(b.check_out).toLocaleDateString()}
                    </td>
                    <td style={{ padding: '12px', fontWeight: 600 }}>{formatPrice(b.total_price)}</td>
                    <td style={{ padding: '12px' }}>
                      <span className={`badge badge-${b.status}`}>{b.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;

