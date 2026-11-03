import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const CurrencyContext = createContext(null);

export const CurrencyProvider = ({ children }) => {
  const [currency, setCurrency] = useState('USD');
  const [rates, setRates] = useState({
    USD: 1.0,
    EUR: 0.92,
    BYN: 3.25,
    RUB: 92.50,
  });

  useEffect(() => {
    const fetchRates = async () => {
      try {
        const res = await api.get('/external/rates');
        if (res.data?.data?.rates) {
          setRates(res.data.data.rates);
        }
      } catch (err) {
        console.warn('Using default exchange rates');
      }
    };
    fetchRates();
  }, []);

  const symbols = {
    USD: '$',
    EUR: '€',
    BYN: 'BYN ',
    RUB: '₽',
  };

  const formatPrice = (amountUSD) => {
    const num = parseFloat(amountUSD) || 0;
    const rate = rates[currency] || 1.0;
    const converted = (num * rate).toFixed(0);

    if (currency === 'BYN') {
      return `${converted} руб.`;
    }
    if (currency === 'RUB') {
      return `${converted} ₽`;
    }
    if (currency === 'EUR') {
      return `€${converted}`;
    }
    return `$${converted}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, rates, formatPrice }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => useContext(CurrencyContext);

