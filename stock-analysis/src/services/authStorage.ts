import config from '../config/env';
import { AuthUser } from '../features/auth/types';

export interface AuthSession {
  accessToken: string;
  user: AuthUser;
}

export const authStorage = {
  getAccessToken: (): string | null =>
    localStorage.getItem(config.auth.tokenKey),

  getUser: (): AuthUser | null => {
    const storedUser = localStorage.getItem(config.auth.userKey);

    if (!storedUser) {
      return null;
    }

    try {
      return JSON.parse(storedUser) as AuthUser;
    } catch {
      localStorage.removeItem(config.auth.userKey);
      return null;
    }
  },

  saveSession: ({ accessToken, user }: AuthSession): void => {
    localStorage.setItem(config.auth.tokenKey, accessToken);
    localStorage.setItem(config.auth.userKey, JSON.stringify(user));
  },

  clearSession: (): void => {
    localStorage.removeItem(config.auth.tokenKey);
    localStorage.removeItem(config.auth.userKey);
  },
};
