import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Notification } from '@/types';
import { STORAGE_KEYS } from '@/lib/constants';
import { generateId } from '@/lib/utils';

interface NotificationState {
  notifications: Notification[];
  addNotification: (title: string, message: string, type: Notification['type'], actionUrl?: string) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  getUnreadCount: () => number;
  clearAll: () => void;
}

export const useNotificationStore = create<NotificationState>()(
  persist(
    (set, get) => ({
      notifications: [],

      addNotification: (title, message, type, actionUrl) => {
        const notification: Notification = {
          id: generateId(),
          userId: 'current',
          title,
          message,
          type,
          isRead: false,
          actionUrl,
          createdAt: new Date().toISOString(),
        };
        set(state => ({
          notifications: [notification, ...state.notifications].slice(0, 50),
        }));
      },

      markAsRead: (id) => {
        set(state => ({
          notifications: state.notifications.map(n =>
            n.id === id ? { ...n, isRead: true } : n
          ),
        }));
      },

      markAllAsRead: () => {
        set(state => ({
          notifications: state.notifications.map(n => ({ ...n, isRead: true })),
        }));
      },

      getUnreadCount: () => {
        return get().notifications.filter(n => !n.isRead).length;
      },

      clearAll: () => set({ notifications: [] }),
    }),
    {
      name: STORAGE_KEYS.NOTIFICATIONS,
    }
  )
);
