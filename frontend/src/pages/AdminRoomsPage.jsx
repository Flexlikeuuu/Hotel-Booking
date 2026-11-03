import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { useCurrency } from '../context/CurrencyContext';
import { useSocket } from '../context/SocketContext';
import { Plus, Edit2, Trash2, Search, X, Check, Eye } from 'lucide-react';

const AdminRoomsPage = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const { formatPrice } = useCurrency();
  const { addToast } = useSocket();

  // Create / Edit modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    room_type: 'standard',
    description: '',
    price_per_night: '',
    capacity: 2,
    image_url: '',
    amenities: 'Wi-Fi, Кондиционер, Телевизор',
    status: 'available',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const res = await api.get('/rooms', { params: { search, limit: 100 } });
      if (res.data?.data?.rooms) {
        setRooms(res.data.data.rooms);
      }
    } catch (err) {
      console.error('Failed to load rooms:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, [search]);

  const handleOpenCreate = () => {
    setEditingRoom(null);
    setFormData({
      title: '',
      room_type: 'standard',
      description: '',
      price_per_night: '100',
      capacity: 2,
      image_url: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
      amenities: 'Wi-Fi, Кондиционер, Сейф, Мини-бар',
      status: 'available',
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (room) => {
    setEditingRoom(room);
    setFormData({
      title: room.title,
      room_type: room.room_type,
      description: room.description,
      price_per_night: room.price_per_night,
      capacity: room.capacity,
      image_url: room.image_url,
      amenities: Array.isArray(room.amenities) ? room.amenities.join(', ') : '',
      status: room.status || 'available',
    });
    setError(null);
    setIsModalOpen(true);
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Вы уверены, что хотите удалить номер "${title}" (ID: ${id})?`)) return;

    try {
      await api.delete(`/rooms/${id}`);
      addToast(`Номер "${title}" успешно удален`, 'info');
      fetchRooms();
    } catch (err) {
      addToast(err.response?.data?.message || 'Ошибка при удалении номера', 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      ...formData,
      price_per_night: parseFloat(formData.price_per_night),
      capacity: parseInt(formData.capacity, 10),
      amenities: formData.amenities.split(',').map((s) => s.trim()).filter(Boolean),
    };

    try {
      if (editingRoom) {
        await api.put(`/rooms/${editingRoom.id}`, payload);
        addToast(`Номер "${formData.title}" успешно обновлен!`, 'success');
      } else {
        await api.post('/rooms', payload);
        addToast(`Номер "${formData.title}" успешно создан!`, 'success');
      }
      setIsModalOpen(false);
      fetchRooms();
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка сохранения номера');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ padding: '40px 0 80px', background: 'var(--bg-main)' }}>
      <div className="container">
        {/* Header and Add button */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px',
          marginBottom: '30px',
        }}>
          <div>
            <span style={{ color: '#d97706', fontWeight: 700, fontSize: '0.85rem', textTransform: 'uppercase' }}>
              Панель администратора
            </span>
            <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2.2rem' }}>
              Управление номерным фондом (CRUD)
            </h1>
          </div>

          <button onClick={handleOpenCreate} className="btn btn-primary" style={{ gap: '8px' }}>
            <Plus size={18} /> Добавить новый номер
          </button>
        </div>

        {/* Search bar */}
        <div style={{
          background: 'white',
          borderRadius: 'var(--border-radius)',
          padding: '16px 20px',
          boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--border-color)',
          marginBottom: '24px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
        }}>
          <Search size={20} color="#94a3b8" />
          <input
            type="text"
            placeholder="Поиск по названию или категории..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ border: 'none', padding: '6px 0' }}
          />
        </div>

        {/* Rooms Table */}
        <div style={{
          background: 'white',
          borderRadius: 'var(--border-radius)',
          boxShadow: 'var(--shadow-sm)',
          border: '1px solid var(--border-color)',
          overflowX: 'auto',
        }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid var(--border-color)', fontSize: '0.85rem', color: '#64748b' }}>
                <th style={{ padding: '16px 20px' }}>Фото</th>
                <th style={{ padding: '16px 20px' }}>Название и категория</th>
                <th style={{ padding: '16px 20px' }}>Вместимость</th>
                <th style={{ padding: '16px 20px' }}>Цена / ночь</th>
                <th style={{ padding: '16px 20px' }}>Статус</th>
                <th style={{ padding: '16px 20px', textAlign: 'right' }}>Действия</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px' }}>
                    Загрузка номеров...
                  </td>
                </tr>
              ) : rooms.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: '#94a3b8' }}>
                    Номера не найдены
                  </td>
                </tr>
              ) : (
                rooms.map((room) => (
                  <tr key={room.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 20px' }}>
                      <img
                        src={room.image_url}
                        alt={room.title}
                        style={{ width: '64px', height: '48px', borderRadius: '6px', objectFit: 'cover' }}
                      />
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{room.title}</div>
                      <span className={`badge badge-${room.room_type}`} style={{ marginTop: '4px' }}>
                        {room.room_type}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px', fontSize: '0.9rem' }}>
                      До {room.capacity} чел.
                    </td>
                    <td style={{ padding: '14px 20px', fontWeight: 700, color: '#1e3a8a' }}>
                      {formatPrice(room.price_per_night)}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      {room.status === 'available' ? (
                        <span className="badge badge-confirmed">Доступен</span>
                      ) : (
                        <span className="badge badge-cancelled">Обслуживание</span>
                      )}
                    </td>
                    <td style={{ padding: '14px 20px', textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button
                          onClick={() => handleOpenEdit(room)}
                          className="btn btn-outline btn-sm"
                          title="Редактировать номер"
                        >
                          <Edit2 size={15} color="#1e3a8a" />
                        </button>
                        <button
                          onClick={() => handleDelete(room.id, room.title)}
                          className="btn btn-outline btn-sm"
                          style={{ borderColor: '#fca5a5' }}
                          title="Удалить номер"
                        >
                          <Trash2 size={15} color="#dc2626" />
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

      {/* Modal Create / Edit */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 style={{ fontSize: '1.3rem' }}>
                {editingRoom ? `Редактирование: ${editingRoom.title}` : 'Добавление нового номера'}
              </h2>
              <button className="modal-close" onClick={() => setIsModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            {error && (
              <div style={{
                background: '#fee2e2',
                color: '#b91c1c',
                padding: '10px 14px',
                borderRadius: '6px',
                fontSize: '0.88rem',
                marginBottom: '16px',
              }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                  Название номера *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Например: Президентский люкс с террасой"
                  required
                />
              </div>

              <div className="grid-2">
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                    Категория *
                  </label>
                  <select
                    value={formData.room_type}
                    onChange={(e) => setFormData({ ...formData, room_type: e.target.value })}
                  >
                    <option value="standard">Стандартный (standard)</option>
                    <option value="deluxe">Делюкс (deluxe)</option>
                    <option value="suite">Люкс (suite)</option>
                    <option value="family">Семейный (family)</option>
                    <option value="presidential">Президентский (presidential)</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                    Статус доступности
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="available">Доступен для брони</option>
                    <option value="maintenance">На техническом обслуживании</option>
                  </select>
                </div>
              </div>

              <div className="grid-2">
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                    Цена за ночь ($ USD) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={formData.price_per_night}
                    onChange={(e) => setFormData({ ...formData, price_per_night: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                    Вместимость (чел.) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                  Ссылка на изображение (URL) *
                </label>
                <input
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  required
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                  Удобства (через запятую)
                </label>
                <input
                  type="text"
                  value={formData.amenities}
                  onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
                  placeholder="Wi-Fi, Завтрак, Кондиционер, Джакузи"
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                  Подробное описание номера *
                </label>
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Опишите вид из окна, планировку, тип кровати и сервисы..."
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ flex: 1 }}
                  onClick={() => setIsModalOpen(false)}
                >
                  Отмена
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 2 }}
                  disabled={submitting}
                >
                  {submitting ? 'Сохранение...' : editingRoom ? 'Обновить номер' : 'Создать номер'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminRoomsPage;

