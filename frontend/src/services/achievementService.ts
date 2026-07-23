import api from './api';
import { Achievement } from '../types';

export const achievementService = {
  getAllAchievements: async (): Promise<Achievement[]> => {
    const res = await api.get<Achievement[]>('/api/achievements');
    return res.data;
  },
  createAchievement: async (achievement: Partial<Achievement>): Promise<Achievement> => {
    const res = await api.post<Achievement>('/api/achievements', achievement);
    return res.data;
  },
  deleteAchievement: async (id: number): Promise<void> => {
    await api.delete(`/api/achievements/${id}`);
  }
};
