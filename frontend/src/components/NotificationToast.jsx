import React from 'react';
import { useSocket } from '../context/SocketContext';
import { Bell, CheckCircle, AlertCircle, X } from 'lucide-react';

const NotificationToast = () => {
  const { toasts, removeToast } = useSocket();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          <div style={{ marginTop: '2px' }}>
            {toast.type === 'success' ? (
              <CheckCircle size={20} color="#16a34a" />
            ) : toast.type === 'error' ? (
              <AlertCircle size={20} color="#dc2626" />
            ) : (
              <Bell size={20} color="#0284c7" />
            )}
          </div>
          <div style={{ flex: 1 }}>
            <h4 style={{ fontSize: '0.9rem', marginBottom: '2px', fontWeight: '700' }}>
              {toast.title}
            </h4>
            <p style={{ fontSize: '0.85rem', color: '#475569', lineHeight: 1.4 }}>
              {toast.message}
            </p>
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default NotificationToast;

