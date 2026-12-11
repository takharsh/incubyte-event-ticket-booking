import { AdminStats } from '../types';
import { apiClient } from './client';

export const adminApi = {
  async getStats(): Promise<AdminStats> {
    const res = await apiClient.get<{ success: true; data: { stats: AdminStats } }>('/admin/stats');
    return res.data.data.stats;
  }
};
