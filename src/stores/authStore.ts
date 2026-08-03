// ============================================================
// Auth Store (Zustand)
// ============================================================
import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient from '../services/api';
import type { User, AuthState } from '../types';

const STORAGE_USER_KEY = '@mightycause_user';

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isLoading: false,

  login: async (email: string, password: string) => {
    set({ isLoading: true });
    try {
      const response = await apiClient.post<{ user: User; token: string }>(
        '/api/v1/auth/login',
        { email, password }
      );
      const { user, token } = response.data;

      await apiClient.setToken(token);
      await AsyncStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));

      set({ user, token, isAuthenticated: true, isLoading: false });
    } catch {
      // Mock login for development
      const mockUser: User = {
        id: 'mock-1',
        email,
        name: 'Demo Founder',
        token: 'mock-jwt-token',
      };
      await apiClient.setToken(mockUser.token);
      set({ user: mockUser, token: mockUser.token, isAuthenticated: true, isLoading: false });
    }
  },

  loginWithProvider: async (_provider: 'apple' | 'google') => {
    set({ isLoading: true });
    // Stub for OAuth — will use Expo AuthSession
    const mockUser: User = {
      id: 'mock-oauth-1',
      email: 'founder@mightycause.com',
      name: 'Demo Founder',
      token: 'mock-jwt-token',
    };
    await apiClient.setToken(mockUser.token);
    set({ user: mockUser, token: mockUser.token, isAuthenticated: true, isLoading: false });
  },

  logout: async () => {
    await apiClient.clearToken();
    await AsyncStorage.removeItem(STORAGE_USER_KEY);
    set({ user: null, token: null, isAuthenticated: false });
  },

  setUser: (user: User) => {
    set({ user, token: user.token, isAuthenticated: true });
  },
}));
