import { api } from '@/lib/apiClient';
import type { User, RegisterData } from '@/types';

interface AuthResponse {
  token: string;
  user: User;
}

export const authService = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/login', { email, password });
    api.setToken(response.token);
    return response;
  },

  register: async (data: RegisterData): Promise<AuthResponse> => {
    const response = await api.post<AuthResponse>('/auth/register', data);
    api.setToken(response.token);
    return response;
  },

  getMe: async (): Promise<User> => {
    return api.get<User>('/auth/me');
  },

  logout: () => {
    api.clearAuth();
  },
};
