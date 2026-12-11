import { AuthPayload, User } from '../types';
import { apiClient } from './client';

export const authApi = {
  async register(payload: { name: string; email: string; password: string }): Promise<AuthPayload> {
    const res = await apiClient.post<{ success: true; data: AuthPayload }>('/auth/register', payload);
    return res.data.data;
  },

  async login(payload: { email: string; password: string }): Promise<AuthPayload> {
    const res = await apiClient.post<{ success: true; data: AuthPayload }>('/auth/login', payload);
    return res.data.data;
  },

  async getMe(): Promise<User> {
    const res = await apiClient.get<{ success: true; data: { user: User } }>('/auth/me');
    return res.data.data.user;
  }
};
