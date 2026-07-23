import api from './api';
import { DashboardStats, Event } from '../types';

export const dashboardService = {
  getStudentStats: async (): Promise<DashboardStats> => {
    const res = await api.get<DashboardStats>('/api/dashboard/student');
    return res.data;
  },
  getAdminStats: async (): Promise<DashboardStats> => {
    const res = await api.get<DashboardStats>('/api/dashboard/admin');
    return res.data;
  },
  getRecommendations: async (): Promise<Event[]> => {
    const res = await api.get<Event[]>('/api/dashboard/recommendations');
    return res.data;
  }
};
