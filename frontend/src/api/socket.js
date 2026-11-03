import { io } from 'socket.io-client';

let socket = null;

export const getSocket = () => {
  if (!socket) {
    // Connect to same origin or environment variable
    socket = io({
      transports: ['websocket', 'polling'],
      autoConnect: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
    });

    socket.on('connect', () => {
      console.log('⚡ Connected to WebSockets server:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('⚡ Disconnected from WebSockets server');
    });
  }
  return socket;
};

