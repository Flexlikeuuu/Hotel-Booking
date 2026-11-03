import React, { createContext, useContext, useState, useEffect } from 'react';
import { getSocket } from '../api/socket';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const { user } = useAuth();

  const addToast = (message, type = 'info', title = 'Уведомление') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type, title }]);

    // Auto dismiss after 5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5500);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    const socket = getSocket();

    // Event: new booking created (alert admins or show toast)
    const handleBookingCreated = (data) => {
      if (user?.role === 'admin') {
        addToast(data.message, 'info', '🔔 Новое бронирование');
      }
    };

    // Event: booking status updated
    const handleStatusUpdated = (data) => {
      if (user && (user.id === data.userId || user.role === 'admin')) {
        addToast(data.message, 'success', 'Статус бронирования обновлен');
      }
    };

    // Event: room created or updated
    const handleRoomUpdated = (data) => {
      addToast(data.message, 'info', 'Обновление номеров');
    };

    // Event: review added
    const handleReviewAdded = (data) => {
      addToast(data.message, 'info', 'Новый отзыв');
    };

    socket.on('booking_created', handleBookingCreated);
    socket.on('booking_status_updated', handleStatusUpdated);
    socket.on('room_created', handleRoomUpdated);
    socket.on('room_updated', handleRoomUpdated);
    socket.on('review_added', handleReviewAdded);

    return () => {
      socket.off('booking_created', handleBookingCreated);
      socket.off('booking_status_updated', handleStatusUpdated);
      socket.off('room_created', handleRoomUpdated);
      socket.off('room_updated', handleRoomUpdated);
      socket.off('review_added', handleReviewAdded);
    };
  }, [user]);

  return (
    <SocketContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);

