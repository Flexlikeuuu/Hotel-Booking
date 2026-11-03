import React from 'react';
import { Link } from 'react-router-dom';
import { Hotel, Phone, Mail, MapPin, ShieldCheck, Award, Heart } from 'lucide-react';

const Footer = () => {
  return (
    <footer style={{
      backgroundColor: '#0f172a',
      color: '#cbd5e1',
      paddingTop: '60px',
      paddingBottom: '30px',
      marginTop: 'auto',
      borderTop: '1px solid #1e293b',
    }}>
      <div className="container">
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: '40px',
          marginBottom: '50px',
        }}>
          {/* Col 1: Brand & Description */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
              <div style={{
                background: 'linear-gradient(135deg, #d97706, #f59e0b)',
                padding: '8px',
                borderRadius: '8px',
                display: 'inline-flex',
              }}>
                <Hotel size={22} color="#ffffff" />
              </div>
              <span style={{
                fontFamily: 'Playfair Display, serif',
                fontSize: '1.25rem',
                color: 'white',
                fontWeight: 700,
              }}>
                GRAND PALACE
              </span>
            </div>
            <p style={{ fontSize: '0.9rem', lineHeight: 1.6, color: '#94a3b8', marginBottom: '16px' }}>
              Автоматизированная система онлайн-бронирования гостиничных номеров и апартаментов премиум-класса.
            </p>
            <div style={{ display: 'flex', gap: '12px' }}>
              <span className="badge badge-suite">5 Звезд ★★★★★</span>
              <span className="badge badge-confirmed">Онлайн оплата</span>
            </div>
          </div>

          {/* Col 2: Quick Links */}
          <div>
            <h4 style={{ color: 'white', marginBottom: '18px', fontSize: '1rem', fontWeight: 600 }}>
              Навигация
            </h4>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '0.9rem' }}>
              <li><Link to="/rooms" style={{ color: '#94a3b8' }}>Все номера и цены</Link></li>
              <li><Link to="/rooms?type=deluxe" style={{ color: '#94a3b8' }}>Номера Делюкс</Link></li>
              <li><Link to="/rooms?type=presidential" style={{ color: '#94a3b8' }}>Президентские люксы</Link></li>
              <li><Link to="/my-bookings" style={{ color: '#94a3b8' }}>Проверить статус брони</Link></li>
            </ul>
          </div>

          {/* Col 3: Contacts */}
          <div>
            <h4 style={{ color: 'white', marginBottom: '18px', fontSize: '1rem', fontWeight: 600 }}>
              Контакты отеля
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem', color: '#94a3b8' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <MapPin size={18} color="#d97706" />
                <span>г. Минск, пр-т Победителей, 10</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Phone size={18} color="#d97706" />
                <span>+375 (17) 200-55-99</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Mail size={18} color="#d97706" />
                <span>reservation@grandpalace.by</span>
              </div>
            </div>
          </div>

          {/* Col 4: Coursework Info */}
          <div>
            <h4 style={{ color: 'white', marginBottom: '18px', fontSize: '1rem', fontWeight: 600 }}>
              О курсовом проекте
            </h4>
            <p style={{ fontSize: '0.85rem', color: '#94a3b8', lineHeight: 1.5, marginBottom: '10px' }}>
              Тема: "Веб-приложение для автоматизации бронирования гостиничных номеров".
            </p>
            <p style={{ fontSize: '0.8rem', color: '#64748b' }}>
              Стек: React.js (Vite), Node.js, Express, PostgreSQL, Docker, WebSockets, REST API.
            </p>
          </div>
        </div>

        <div style={{
          borderTop: '1px solid #1e293b',
          paddingTop: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px',
          fontSize: '0.85rem',
          color: '#64748b',
        }}>
          <div>© {new Date().getFullYear()} Отель "Grand Palace". Все права защищены.</div>
          <div>Разработано для защиты курсовой работы в Visual Studio Code.</div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

