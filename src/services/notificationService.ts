import { api } from '@/lib/apiClient';
import type { Notification } from '@/types';

export const notificationService = {
  list: async (): Promise<Notification[]> => {
    return api.get<Notification[]>('/notifications');
  },

  markRead: async (id: string): Promise<void> => {
    return api.put<void>(`/notifications/${id}/read`);
  },

  markAllRead: async (): Promise<void> => {
    return api.put<void>('/notifications/read-all');
  },
};
