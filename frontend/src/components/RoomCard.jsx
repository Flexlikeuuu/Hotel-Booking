import React from 'react';
import { Link } from 'react-router-dom';
import { useCurrency } from '../context/CurrencyContext';
import { Users, Star, ArrowRight } from 'lucide-react';

const RoomCard = ({ room, onBookNow }) => {
  const { formatPrice } = useCurrency();

  const getBadgeClass = (type) => {
    switch (type) {
      case 'deluxe': return 'badge-deluxe';
      case 'suite': return 'badge-suite';
      case 'family': return 'badge-family';
      case 'presidential': return 'badge-presidential';
      default: return 'badge-standard';
    }
  };

  const getTypeText = (type) => {
    const map = {
      standard: 'Стандарт',
      deluxe: 'Делюкс',
      suite: 'Люкс',
      family: 'Семейный',
      presidential: 'Президентский',
    };
    return map[type] || type;
  };

  return (
    <div style={{
      background: 'white',
      borderRadius: 'var(--border-radius)',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-md)',
      display: 'flex',
      flexDirection: 'column',
      transition: 'transform 0.25s ease, box-shadow 0.25s ease',
      border: '1px solid var(--border-color)',
    }}
    className="room-card"
    >
      {/* Image container */}
      <div style={{ position: 'relative', width: '100%', height: '220px', overflow: 'hidden' }}>
        <img
          src={room.image_url}
          alt={room.title}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transition: 'transform 0.4s ease',
          }}
          className="room-image"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80';
          }}
        />
        <div style={{ position: 'absolute', top: '12px', left: '12px' }}>
          <span className={`badge ${getBadgeClass(room.room_type)}`}>
            {getTypeText(room.room_type)}
          </span>
        </div>
        <div style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          background: 'rgba(15, 23, 42, 0.75)',
          color: '#fbbf24',
          borderRadius: '9999px',
          padding: '3px 8px',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          fontSize: '0.8rem',
          fontWeight: 700,
        }}>
          <Star size={13} fill="#fbbf24" color="#fbbf24" />
          <span>{parseFloat(room.rating).toFixed(1)}</span>
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b', fontSize: '0.85rem', marginBottom: '8px' }}>
          <Users size={15} />
          <span>До {room.capacity} {room.capacity === 1 ? 'гостя' : 'гостей'}</span>
        </div>

        <h3 style={{ fontSize: '1.15rem', marginBottom: '10px', minHeight: '44px' }}>
          <Link to={`/rooms/${room.id}`} style={{ color: 'inherit' }}>
            {room.title}
          </Link>
        </h3>

        <p style={{
          fontSize: '0.88rem',
          color: '#64748b',
          marginBottom: '16px',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          lineHeight: 1.5,
        }}>
          {room.description}
        </p>

        {/* Amenities preview */}
        {room.amenities && room.amenities.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '18px' }}>
            {room.amenities.slice(0, 3).map((item, idx) => (
              <span
                key={idx}
                style={{
                  background: '#f1f5f9',
                  color: '#475569',
                  fontSize: '0.75rem',
                  padding: '3px 8px',
                  borderRadius: '4px',
                }}
              >
                {item}
              </span>
            ))}
            {room.amenities.length > 3 && (
              <span style={{ color: '#94a3b8', fontSize: '0.75rem', alignSelf: 'center' }}>
                +{room.amenities.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer with Price and Buttons */}
        <div style={{
          marginTop: 'auto',
          paddingTop: '16px',
          borderTop: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}>
          <div>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8', display: 'block' }}>от</span>
            <span style={{ fontSize: '1.3rem', fontWeight: 700, color: '#1e3a8a' }}>
              {formatPrice(room.price_per_night)}
            </span>
            <span style={{ fontSize: '0.75rem', color: '#64748b' }}> / ночь</span>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <Link to={`/rooms/${room.id}`} className="btn btn-outline btn-sm">
              Инфо
            </Link>
            <button
              onClick={() => onBookNow ? onBookNow(room) : null}
              className="btn btn-primary btn-sm"
            >
              Бронь
            </button>
          </div>
        </div>
      </div>

      <style>{`
        .room-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-xl);
        }
        .room-card:hover .room-image {
          transform: scale(1.05);
        }
      `}</style>
    </div>
  );
};

export default RoomCard;

