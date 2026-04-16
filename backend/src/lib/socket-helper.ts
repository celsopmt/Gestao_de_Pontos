import { Server } from 'socket.io';

// Helper to emit events to specific user's room
export function emitToUser(io: Server, userId: string, event: string, data: any) {
  io.to(`user:${userId}`).emit(event, data);
}

// Helper to emit events to all connected clients (legacy behavior)
export function emitToAll(io: Server, event: string, data: any) {
  io.emit(event, data);
}
