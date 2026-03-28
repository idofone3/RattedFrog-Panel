import { create } from 'zustand';
import api from '../lib/api';

interface AuthState {
  token: string | null;
  isAuthenticated: boolean;
  login: (token: string) => void;
  logout: () => void;
  checkAuth: () => Promise<boolean>;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('token'),
  isAuthenticated: !!localStorage.getItem('token'),
  login: (token) => {
    localStorage.setItem('token', token);
    set({ token, isAuthenticated: true });
  },
  logout: () => {
    localStorage.removeItem('token');
    set({ token: null, isAuthenticated: false });
  },
  checkAuth: async () => {
    try {
      await api.get('/auth/verify');
      return true;
    } catch (err) {
      localStorage.removeItem('token');
      set({ token: null, isAuthenticated: false });
      return false;
    }
  }
}));
