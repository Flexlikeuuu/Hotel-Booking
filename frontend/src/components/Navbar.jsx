import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import WeatherWidget from './WeatherWidget';
import { 
  Hotel, 
  Menu, 
  X, 
  User, 
  LogOut, 
  Calendar, 
  Settings, 
  BarChart3, 
  Layers,
  ChevronDown
} from 'lucide-react';

const Navbar = () => {
  const { user, isAdmin, logout } = useAuth();
  const { currency, setCurrency } = useCurrency();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminDropdownOpen, setAdminDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <header style={{
      backgroundColor: '#1e3a8a',
      color: 'white',
      position: 'sticky',
      top: 0,
      zIndex: 900,
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
    }}>
      <div className="container" style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '74px',
      }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            background: 'linear-gradient(135deg, #d97706, #f59e0b)',
            padding: '8px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Hotel size={24} color="#ffffff" />
          </div>
          <div>
            <span style={{
              fontFamily: 'Playfair Display, serif',
              fontSize: '1.35rem',
              fontWeight: 700,
              letterSpacing: '0.5px',
              display: 'block',
              lineHeight: 1.1,
            }}>
              GRAND PALACE
            </span>
            <span style={{
              fontSize: '0.65rem',
              letterSpacing: '1.5px',
              color: '#93c5fd',
              textTransform: 'uppercase',
            }}>
              Luxury Hotel & Spa
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: '24px' }} className="desktop-nav">
          <Link
            to="/rooms"
            style={{
              fontWeight: 600,
              color: isActive('/rooms') ? '#fcd34d' : '#f1f5f9',
              transition: 'color 0.2s',
            }}
          >
            Номера и люксы
          </Link>

          {user && (
            <Link
              to="/my-bookings"
              style={{
                fontWeight: 600,
                color: isActive('/my-bookings') ? '#fcd34d' : '#f1f5f9',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              <Calendar size={18} />
              Мои бронирования
            </Link>
          )}

          {/* Admin Menu */}
          {isAdmin && (
            <div style={{ position: 'relative' }}>
              <button
                onClick={() => setAdminDropdownOpen(!adminDropdownOpen)}
                style={{
                  background: 'rgba(255, 255, 255, 0.12)',
                  color: 'white',
                  padding: '6px 14px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                }}
              >
                <Settings size={17} />
                <span>Управление</span>
                <ChevronDown size={14} />
              </button>

              {adminDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '110%',
                    left: 0,
                    width: '210px',
                    background: 'white',
                    color: '#0f172a',
                    borderRadius: '10px',
                    boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
                    padding: '8px 0',
                    zIndex: 1000,
                    border: '1px solid #e2e8f0',
                  }}
                  onMouseLeave={() => setAdminDropdownOpen(false)}
                >
                  <Link
                    to="/admin/rooms"
                    onClick={() => setAdminDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 16px',
                      fontSize: '0.9rem',
                      fontWeight: 500,
                    }}
                    className="dropdown-item"
                  >
                    <Layers size={16} color="#1e3a8a" />
                    База номеров (CRUD)
                  </Link>
                  <Link
                    to="/admin/bookings"
                    onClick={() => setAdminDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 16px',
                      fontSize: '0.9rem',
                      fontWeight: 500,
                    }}
                    className="dropdown-item"
                  >
                    <Calendar size={16} color="#d97706" />
                    Все бронирования
                  </Link>
                  <Link
                    to="/admin/dashboard"
                    onClick={() => setAdminDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '10px 16px',
                      fontSize: '0.9rem',
                      fontWeight: 500,
                    }}
                    className="dropdown-item"
                  >
                    <BarChart3 size={16} color="#16a34a" />
                    Аналитика и выручка
                  </Link>
                </div>
              )}
            </div>
          )}
        </nav>

        {/* Right side widgets: Weather + Currency + Auth */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
          <WeatherWidget />

          {/* Currency Switcher */}
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            style={{
              background: 'rgba(255, 255, 255, 0.15)',
              color: 'white',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '8px',
              padding: '4px 8px',
              fontSize: '0.85rem',
              fontWeight: 600,
              cursor: 'pointer',
              width: 'auto',
            }}
          >
            <option value="USD" style={{ color: '#000' }}>USD ($)</option>
            <option value="BYN" style={{ color: '#000' }}>BYN (руб)</option>
            <option value="EUR" style={{ color: '#000' }}>EUR (€)</option>
            <option value="RUB" style={{ color: '#000' }}>RUB (₽)</option>
          </select>

          {/* User actions */}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }} className="user-section">
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '4px 12px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '20px',
                fontSize: '0.88rem',
              }}>
                <User size={16} color="#fcd34d" />
                <span style={{ fontWeight: 600 }}>{user.username}</span>
                {isAdmin && (
                  <span style={{
                    fontSize: '0.7rem',
                    background: '#d97706',
                    padding: '1px 6px',
                    borderRadius: '4px',
                    textTransform: 'uppercase',
                  }}>
                    Admin
                  </span>
                )}
              </div>
              <button
                onClick={handleLogout}
                title="Выйти"
                style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  color: '#fca5a5',
                  padding: '8px',
                  borderRadius: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} className="auth-btns">
              <Link to="/login" className="btn btn-outline" style={{ color: 'white', borderColor: 'rgba(255,255,255,0.4)', padding: '6px 14px' }}>
                Войти
              </Link>
              <Link to="/register" className="btn btn-secondary" style={{ padding: '6px 14px' }}>
                Регистрация
              </Link>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="mobile-menu-toggle"
            style={{
              background: 'transparent',
              color: 'white',
              display: 'none',
              padding: '6px',
            }}
          >
            {mobileMenuOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div style={{
          backgroundColor: '#172554',
          padding: '20px',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}>
          <Link
            to="/rooms"
            onClick={() => setMobileMenuOpen(false)}
            style={{ fontWeight: 600, color: 'white' }}
          >
            Номера и люксы
          </Link>
          {user && (
            <Link
              to="/my-bookings"
              onClick={() => setMobileMenuOpen(false)}
              style={{ fontWeight: 600, color: 'white' }}
            >
              Мои бронирования
            </Link>
          )}
          {isAdmin && (
            <>
              <div style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: '#93c5fd', marginTop: '8px' }}>
                Панель управления
              </div>
              <Link to="/admin/rooms" onClick={() => setMobileMenuOpen(false)} style={{ color: 'white' }}>
                База номеров (CRUD)
              </Link>
              <Link to="/admin/bookings" onClick={() => setMobileMenuOpen(false)} style={{ color: 'white' }}>
                Все бронирования
              </Link>
              <Link to="/admin/dashboard" onClick={() => setMobileMenuOpen(false)} style={{ color: 'white' }}>
                Аналитика и выручка
              </Link>
            </>
          )}

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: '14px' }}>
            {user ? (
              <button
                onClick={handleLogout}
                className="btn btn-danger"
                style={{ width: '100%', gap: '8px' }}
              >
                <LogOut size={16} /> Выйти ({user.username})
              </button>
            ) : (
              <div style={{ display: 'flex', gap: '10px' }}>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-outline"
                  style={{ flex: 1, color: 'white', borderColor: 'white' }}
                >
                  Войти
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                >
                  Регистрация
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 868px) {
          .desktop-nav, .user-section, .auth-btns {
            display: none !important;
          }
          .mobile-menu-toggle {
            display: block !important;
          }
        }
        .dropdown-item:hover {
          background-color: #f8fafc;
        }
      `}</style>
    </header>
  );
};

export default Navbar;

