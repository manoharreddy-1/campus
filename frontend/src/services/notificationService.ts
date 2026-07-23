import api from './api';
import { Notification } from '../types';

export const notificationService = {
  getUserNotifications: async (): Promise<Notification[]> => {
    const res = await api.get<Notification[]>('/api/notifications');
    return res.data;
  },
  markAsRead: async (id: number): Promise<void> => {
    await api.put(`/api/notifications/${id}/read`);
  },
  markAllAsRead: async (): Promise<void> => {
    await api.put('/api/notifications/read-all');
  },
  getUnreadCount: async (): Promise<number> => {
    const res = await api.get<number>('/api/notifications/unread-count');
    return res.data;
  }
};
