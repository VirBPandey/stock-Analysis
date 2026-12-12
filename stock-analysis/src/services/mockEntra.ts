import { authApi } from './api';

export interface MockEntraUser {
  id: number;
  username: string;
  role: string;
}

export interface MockEntraSession {
  accessToken: string;
  user: MockEntraUser;
}

interface MockEntraTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  user: MockEntraUser;
}

export const mockEntra = {
  signIn: async (username: string, password: string): Promise<MockEntraSession> => {
    const response = await authApi.mockEntraLogin(username, password);
    const data = response.data as MockEntraTokenResponse;

    return {
      accessToken: data.access_token,
      user: data.user,
    };
  },
};
