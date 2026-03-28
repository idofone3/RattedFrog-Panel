import { create } from 'zustand';
import io from 'socket.io-client';
import api from '../lib/api';

interface ServerState {
  status: 'offline' | 'starting' | 'online' | 'stopping';
  players: string[];
  tps: string;
  logs: string[];
  socket: ReturnType<typeof io> | null;
  connectSocket: () => void;
  disconnectSocket: () => void;
  startServer: () => Promise<void>;
  stopServer: () => Promise<void>;
  restartServer: () => Promise<void>;
  sendCommand: (cmd: string) => void;
  clearLogs: () => void;
}

export const useServerStore = create<ServerState>((set, get) => ({
  status: 'offline',
  players: [],
  tps: '20.0',
  logs: [],
  socket: null,
  connectSocket: () => {
    if (get().socket) return;
    
    const wsUrl = import.meta.env.VITE_WS_URL || window.location.origin;
    const socket = io(wsUrl, {
      auth: {
        token: localStorage.getItem('token')
      }
    });
    
    socket.on('status', (status) => set({ status }));
    socket.on('players', (players) => set({ players }));
    socket.on('tps', (tps) => set({ tps }));
    socket.on('console', (log) => set((state) => ({ logs: [...state.logs, log].slice(-1000) })));
    
    set({ socket });
  },
  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null });
    }
  },
  startServer: async () => {
    await api.post('/server/start');
  },
  stopServer: async () => {
    await api.post('/server/stop');
  },
  restartServer: async () => {
    await api.post('/server/restart');
  },
  sendCommand: (cmd: string) => {
    const { socket } = get();
    if (socket) {
      socket.emit('command', cmd);
    }
  },
  clearLogs: () => set({ logs: [] })
}));
