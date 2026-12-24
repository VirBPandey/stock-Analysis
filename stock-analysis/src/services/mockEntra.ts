import { authApi } from './auth';

import { AuthSession, AuthUser } from '../features/auth/types';

interface MockEntraTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: AuthUser;
}

export const mockEntra = {
  signIn: async (username: string, password: string): Promise<AuthSession> => {
    const response = await authApi.mockEntraLogin(username, password);
    const data = response.data as MockEntraTokenResponse;

    return {
      accessToken: data.access_token,
      user: data.user,
    };
  },
};
