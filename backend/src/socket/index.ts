import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';

export function setupSocket(io: Server) {
  // Authentication middleware for socket connections
  io.use((socket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;

    if (!token) {
      return next(new Error('Authentication required'));
    }

    try {
      const decoded = jwt.verify(
        token as string,
        process.env.JWT_SECRET || 'default-secret-change-in-production'
      ) as { userId: string };

      socket.data.userId = decoded.userId;
      next();
    } catch (error) {
      next(new Error('Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Client connected: ${socket.id} (User: ${socket.data.userId})`);

    // Join user-specific room for targeted broadcasts
    socket.join(`user:${socket.data.userId}`);

    socket.on('disconnect', () => {
      console.log(`❌ Client disconnected: ${socket.id}`);
    });
  });
}
