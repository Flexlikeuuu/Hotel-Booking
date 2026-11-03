import React, { useState, useEffect } from 'react';
import api from '../api/axios';
import { CloudSun } from 'lucide-react';

const WeatherWidget = () => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWeather = async () => {
      try {
        const res = await api.get('/external/weather');
        if (res.data?.data) {
          setWeather(res.data.data);
        }
      } catch (err) {
        console.warn('Weather fetch error:', err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchWeather();
  }, []);

  if (loading || !weather) return null;

  return (
    <div
      title={`Погода в отеле: ${weather.description}, ветер ${weather.windSpeed} км/ч`}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '5px 12px',
        background: 'rgba(255, 255, 255, 0.15)',
        backdropFilter: 'blur(6px)',
        borderRadius: '9999px',
        fontSize: '0.85rem',
        color: 'inherit',
        border: '1px solid rgba(255, 255, 255, 0.25)',
      }}
    >
      <CloudSun size={16} />
      <span>Минск: <strong>{weather.temperature}°C</strong></span>
    </div>
  );
};

export default WeatherWidget;

