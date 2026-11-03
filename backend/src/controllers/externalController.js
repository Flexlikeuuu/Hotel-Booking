const { getHotelWeather } = require('../services/weatherService');
const { getExchangeRates } = require('../services/currencyService');
const bookingModel = require('../models/bookingModel');

const getWeather = async (req, res, next) => {
  try {
    const lat = req.query.lat ? parseFloat(req.query.lat) : 53.9006;
    const lon = req.query.lon ? parseFloat(req.query.lon) : 27.5590;
    const weather = await getHotelWeather(lat, lon);

    res.json({
      success: true,
      data: weather,
    });
  } catch (err) {
    next(err);
  }
};

const getCurrencies = async (req, res, next) => {
  try {
    const rates = await getExchangeRates();
    res.json({
      success: true,
      data: rates,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * Mock external payment gateway processing (e.g. Stripe/CloudPayments/Assist)
 */
const simulatePayment = async (req, res, next) => {
  try {
    const { booking_id, card_number, card_holder, exp_date, cvv, amount } = req.body;

    if (!booking_id || !card_number || !card_holder || !exp_date || !cvv) {
      return res.status(400).json({
        success: false,
        message: 'Все платежные реквизиты (номер карты, держатель, срок действия, CVV) обязательны',
      });
    }

    // Clean card number
    const cleanCard = card_number.replace(/\s+/g, '');
    if (cleanCard.length < 13 || cleanCard.length > 19) {
      return res.status(400).json({
        success: false,
        message: 'Неверный формат номера банковской карты',
      });
    }

    const booking = await bookingModel.findById(booking_id);
    if (!booking) {
      return res.status(404).json({
        success: false,
        message: 'Бронирование не найдено',
      });
    }

    // Simulate 400ms gateway delay
    await new Promise((resolve) => setTimeout(resolve, 400));

    // Update payment status to paid in database
    await bookingModel.updatePaymentStatus(booking_id, 'paid');

    const transactionId = `TXN-${Date.now()}-${Math.floor(Math.random() * 9000 + 1000)}`;

    res.json({
      success: true,
      message: 'Оплата успешно проведена через платежный шлюз!',
      data: {
        transactionId,
        booking_id,
        amount: amount || booking.total_price,
        status: 'PAID',
        currency: 'USD',
        cardLast4: cleanCard.slice(-4),
        paidAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getWeather,
  getCurrencies,
  simulatePayment,
};

