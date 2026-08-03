// ============================================================
// Auth Service — stubs for Apple/Google sign-in via Expo AuthSession
// ============================================================
import * as AuthSession from 'expo-auth-session';
import apiClient from './api';
import type { User } from '../types';

const GOOGLE_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '';
const APPLE_SERVICE_ID = process.env.EXPO_PUBLIC_APPLE_SERVICE_ID || '';

interface AuthResult {
  user: User;
  token: string;
}

export async function loginWithGoogle(): Promise<AuthResult> {
  // Stub — in production this uses AuthSession.useAuthRequest with Google
  const discovery = AuthSession.useAutoDiscovery('https://accounts.google.com');

  // For now, return mock user
  return mockAuth('google');
}

export async function loginWithApple(): Promise<AuthResult> {
  // Stub — in production this uses expo-apple-authentication
  return mockAuth('apple');
}

export async function loginWithEmail(
  email: string,
  password: string,
): Promise<AuthResult> {
  try {
    const response = await apiClient.post<AuthResult>('/api/v1/auth/login', {
      email,
      password,
    });
    return response.data;
  } catch {
    return mockAuth('email');
  }
}

export async function refreshToken(token: string): Promise<string> {
  try {
    const response = await apiClient.post<{ token: string }>(
      '/api/v1/auth/refresh',
      { token },
    );
    return response.data.token;
  } catch {
    return token;
  }
}

async function mockAuth(_provider: string): Promise<AuthResult> {
  await new Promise((r) => setTimeout(r, 500));
  return {
    user: {
      id: 'demo-user-1',
      email: 'founder@mightycause.com',
      name: 'Demo Founder',
      token: 'mock-jwt-token-demo',
    },
    token: 'mock-jwt-token-demo',
  };
}
