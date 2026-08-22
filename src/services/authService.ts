import * as SecureStore from 'expo-secure-store';

import { apiRequest } from './apiClient';
import type { AuthSession } from '../types/api';

const sessionKey = 'neardy.auth.session';

export const authService = {
  async signInWithGoogle(idToken: string): Promise<AuthSession> {
    const session = await apiRequest<AuthSession>('/auth/google', {
      method: 'POST', body: JSON.stringify({ idToken }),
    });
    await SecureStore.setItemAsync(sessionKey, JSON.stringify(session));
    return session;
  },
  async getStoredSession(): Promise<AuthSession | undefined> {
    const stored = await SecureStore.getItemAsync(sessionKey);
    if (!stored) return undefined;
    try { return JSON.parse(stored) as AuthSession; } catch {
      await SecureStore.deleteItemAsync(sessionKey);
      return undefined;
    }
  },
  signOut: () => SecureStore.deleteItemAsync(sessionKey),
};
