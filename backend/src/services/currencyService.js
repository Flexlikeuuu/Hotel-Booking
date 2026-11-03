const axios = require('axios');

let cachedRates = null;
let lastRatesFetch = 0;
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

/**
 * Default fallback exchange rates relative to USD
 */
const DEFAULT_RATES = {
  base: 'USD',
  date: new Date().toISOString().split('T')[0],
  rates: {
    USD: 1.0,
    EUR: 0.92,
    BYN: 3.25,
    RUB: 92.50,
  },
};

const getExchangeRates = async () => {
  const now = Date.now();
  if (cachedRates && now - lastRatesFetch < CACHE_TTL) {
    return cachedRates;
  }

  try {
    // Open access free exchange rate API (no key required)
    const response = await axios.get('https://open.er-api.com/v6/latest/USD', {
      timeout: 5000,
    });

    if (response.data && response.data.rates) {
      cachedRates = {
        base: 'USD',
        date: response.data.time_last_update_utc,
        rates: {
          USD: 1.0,
          EUR: Number(response.data.rates.EUR?.toFixed(4)) || DEFAULT_RATES.rates.EUR,
          BYN: Number(response.data.rates.BYN?.toFixed(2)) || DEFAULT_RATES.rates.BYN,
          RUB: Number(response.data.rates.RUB?.toFixed(2)) || DEFAULT_RATES.rates.RUB,
        },
      };
      lastRatesFetch = now;
      return cachedRates;
    }
    return DEFAULT_RATES;
  } catch (err) {
    console.warn('⚠️ Currency API unavailable, using fallback rates:', err.message);
    return DEFAULT_RATES;
  }
};

module.exports = { getExchangeRates };

