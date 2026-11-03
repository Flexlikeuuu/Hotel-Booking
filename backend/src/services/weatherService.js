const axios = require('axios');

// In-memory cache to prevent excessive requests
let cachedWeather = null;
let lastFetchTime = 0;
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

/**
 * WMO Weather interpretation codes
 */
const getWeatherDescription = (code) => {
  const codes = {
    0: 'Ясно, безоблачно ☀️',
    1: 'Преимущественно ясно 🌤️',
    2: 'Переменная облачность ⛅',
    3: 'Пасмурно ☁️',
    45: 'Туман 🌫️',
    48: 'Изморозь ❄️',
    51: 'Легкая морось 🌦️',
    61: 'Небольшой дождь 🌧️',
    63: 'Умеренный дождь 🌧️',
    65: 'Сильный ливень ⛈️',
    71: 'Небольшой снегопад 🌨️',
    73: 'Снегопад ❄️',
    75: 'Сильный снегопад 🌨️',
    95: 'Гроза ⚡',
  };
  return codes[code] || 'Благоприятная погода 🌤️';
};

/**
 * Fetches current weather for the hotel location (Default: Minsk)
 */
const getHotelWeather = async (lat = 53.9006, lon = 27.5590) => {
  const now = Date.now();
  if (cachedWeather && now - lastFetchTime < CACHE_TTL) {
    return cachedWeather;
  }

  try {
    const response = await axios.get('https://api.open-meteo.com/v1/forecast', {
      params: {
        latitude: lat,
        longitude: lon,
        current_weather: true,
        timezone: 'auto',
      },
      timeout: 5000,
    });

    const current = response.data.current_weather;
    cachedWeather = {
      city: 'Минск (Отель "Grand Palace")',
      temperature: current.temperature,
      windSpeed: current.windspeed,
      weatherCode: current.weathercode,
      description: getWeatherDescription(current.weathercode),
      time: current.time,
      isDay: current.is_day === 1,
      cached: false,
    };
    lastFetchTime = now;
    return cachedWeather;
  } catch (error) {
    console.warn('⚠️ Weather API unavailable, returning default/fallback weather:', error.message);
    return {
      city: 'Минск (Отель "Grand Palace")',
      temperature: 21,
      windSpeed: 4.5,
      weatherCode: 1,
      description: 'Преимущественно ясно, комфортная погода 🌤️',
      time: new Date().toISOString(),
      isDay: true,
      fallback: true,
    };
  }
};

module.exports = { getHotelWeather };

