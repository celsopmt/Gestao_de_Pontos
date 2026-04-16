'use client';

import { useEffect, useRef, useCallback } from 'react';
import { io, Socket } from 'socket.io-client';

type SocketEvent = 'workday:created' | 'workday:updated' | 'workday:deleted' | 'dashboard:updated';

interface UseSocketOptions {
  onWorkdayCreated?: (data: unknown) => void;
  onWorkdayUpdated?: (data: unknown) => void;
  onWorkdayDeleted?: (data: { id: string }) => void;
  onDashboardUpdated?: () => void;
}

export function useSocket(options: UseSocketOptions = {}) {
  const socketRef = useRef<Socket | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  useEffect(() => {
    const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001';
    const token = typeof window !== 'undefined' ? localStorage.getItem('@GestaoPonto:token') : null;

    const socket = io(socketUrl, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      auth: {
        token: token,
      },
    });

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('🔌 Socket connected:', socket.id);
    });

    socket.on('disconnect', () => {
      console.log('❌ Socket disconnected');
    });

    socket.on('connect_error', (error) => {
      console.error('Socket connection error:', error.message);
    });

    socket.on('workday:created', (data) => {
      optionsRef.current.onWorkdayCreated?.(data);
    });

    socket.on('workday:updated', (data) => {
      optionsRef.current.onWorkdayUpdated?.(data);
    });

    socket.on('workday:deleted', (data: { id: string }) => {
      optionsRef.current.onWorkdayDeleted?.(data);
    });

    socket.on('dashboard:updated', () => {
      optionsRef.current.onDashboardUpdated?.();
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const emit = useCallback((event: SocketEvent, data?: unknown) => {
    socketRef.current?.emit(event, data);
  }, []);

  return { emit, socket: socketRef.current };
}
