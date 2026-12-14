import { api } from './http';

export const authApi = {
  mockEntraLogin: (username: string, password: string) =>
    api.post('/auth/mock-entra/token', { username, password }),
};
