import React, { useState } from 'react';
import api from '../api/axios';
import { useCurrency } from '../context/CurrencyContext';
import { useSocket } from '../context/SocketContext';
import { CreditCard, Lock, CheckCircle2, X } from 'lucide-react';

const PaymentModal = ({ booking, isOpen, onClose, onPaymentSuccess }) => {
  const { formatPrice } = useCurrency();
  const { addToast } = useSocket();

  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardHolder, setCardHolder] = useState('KIRILL CLIENT');
  const [expDate, setExpDate] = useState('12/28');
  const [cvv, setCvv] = useState('888');
  const [loading, setLoading] = useState(false);
  const [successReceipt, setSuccessReceipt] = useState(null);
  const [error, setError] = useState(null);

  if (!isOpen || !booking) return null;

  const handlePay = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await api.post('/external/payment-simulate', {
        booking_id: booking.id,
        card_number: cardNumber.replace(/[•\s]/g, '4'),
        card_holder: cardHolder,
        exp_date: expDate,
        cvv: cvv,
        amount: booking.total_price,
      });

      setSuccessReceipt(res.data.data);
      addToast('Оплата успешно подтверждена банком!', 'success');
      if (onPaymentSuccess) onPaymentSuccess(booking.id);
    } catch (err) {
      setError(err.response?.data?.message || 'Ошибка проведения платежа через банковский шлюз');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <CreditCard size={22} color="#1e3a8a" />
            <h2 style={{ fontSize: '1.2rem' }}>Безопасная онлайн-оплата</h2>
          </div>
          <button className="modal-close" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        {successReceipt ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <CheckCircle2 size={56} color="#16a34a" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.3rem', color: '#16a34a', marginBottom: '8px' }}>
              Оплата прошла успешно!
            </h3>
            <p style={{ color: '#64748b', fontSize: '0.9rem', marginBottom: '18px' }}>
              Транзакция авторизована. Чек отправлен на ваш e-mail.
            </p>

            <div style={{
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '16px',
              textAlign: 'left',
              fontSize: '0.85rem',
              marginBottom: '20px',
            }}>
              <div><strong>Номер транзакции:</strong> {successReceipt.transactionId}</div>
              <div><strong>Бронирование:</strong> #{booking.id}</div>
              <div><strong>Сумма:</strong> {formatPrice(booking.total_price)}</div>
              <div><strong>Карта:</strong> •••• {successReceipt.cardLast4}</div>
              <div><strong>Статус:</strong> Оплачено (PAID)</div>
            </div>

            <button
              onClick={onClose}
              className="btn btn-primary"
              style={{ width: '100%' }}
            >
              Закрыть
            </button>
          </div>
        ) : (
          <form onSubmit={handlePay} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {error && (
              <div style={{
                background: '#fee2e2',
                color: '#b91c1c',
                padding: '10px 14px',
                borderRadius: '6px',
                fontSize: '0.85rem',
              }}>
                {error}
              </div>
            )}

            <div style={{
              background: 'linear-gradient(135deg, #1e3a8a, #0f172a)',
              color: 'white',
              borderRadius: '12px',
              padding: '20px',
              position: 'relative',
              boxShadow: '0 8px 16px rgba(30, 58, 138, 0.25)',
              marginBottom: '4px',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <span style={{ fontSize: '0.8rem', letterSpacing: '1px', opacity: 0.8 }}>PAYMENT GATEWAY</span>
                <Lock size={16} />
              </div>
              <div style={{ fontSize: '1.2rem', letterSpacing: '2px', fontFamily: 'monospace', marginBottom: '16px' }}>
                {cardNumber}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                <div>
                  <div style={{ opacity: 0.7, fontSize: '0.7rem' }}>ВЛАДЕЛЕЦ</div>
                  <div>{cardHolder}</div>
                </div>
                <div>
                  <div style={{ opacity: 0.7, fontSize: '0.7rem' }}>СРОК</div>
                  <div>{expDate}</div>
                </div>
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                Номер карты
              </label>
              <input
                type="text"
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="4242 4242 4242 4242"
                required
              />
            </div>

            <div className="grid-2">
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                  Срок действия
                </label>
                <input
                  type="text"
                  value={expDate}
                  onChange={(e) => setExpDate(e.target.value)}
                  placeholder="MM/YY"
                  required
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                  CVV / CVC
                </label>
                <input
                  type="password"
                  maxLength={4}
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value)}
                  placeholder="123"
                  required
                />
              </div>
            </div>

            <div>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '4px' }}>
                Имя на карте (латиницей)
              </label>
              <input
                type="text"
                value={cardHolder}
                onChange={(e) => setCardHolder(e.target.value.toUpperCase())}
                placeholder="IVAN IVANOV"
                required
              />
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              background: '#f8fafc',
              borderRadius: '8px',
              border: '1px solid #e2e8f0',
            }}>
              <span style={{ fontSize: '0.9rem', color: '#64748b' }}>К списанию:</span>
              <span style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1e3a8a' }}>
                {formatPrice(booking.total_price)}
              </span>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '8px' }}
              disabled={loading}
            >
              {loading ? 'Обработка транзакции...' : `Оплатить ${formatPrice(booking.total_price)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;

