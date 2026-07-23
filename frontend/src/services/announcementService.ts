import api from './api';
import { Announcement, Comment } from '../types';

export const announcementService = {
  getAllAnnouncements: async (): Promise<Announcement[]> => {
    const res = await api.get<Announcement[]>('/api/announcements');
    return res.data;
  },
  getAnnouncementsByClub: async (clubId: number): Promise<Announcement[]> => {
    const res = await api.get<Announcement[]>(`/api/announcements/club/${clubId}`);
    return res.data;
  },
  createAnnouncement: async (announcement: Partial<Announcement>): Promise<Announcement> => {
    const res = await api.post<Announcement>('/api/announcements', announcement);
    return res.data;
  },
  deleteAnnouncement: async (id: number): Promise<void> => {
    await api.delete(`/api/announcements/${id}`);
  },
  addComment: async (announcementId: number, commentText: string): Promise<Comment> => {
    const res = await api.post<Comment>(`/api/announcements/${announcementId}/comments`, { commentText });
    return res.data;
  },
  deleteComment: async (commentId: number): Promise<void> => {
    await api.delete(`/api/announcements/comments/${commentId}`);
  },
  likeAnnouncement: async (id: number): Promise<void> => {
    await api.post(`/api/announcements/${id}/like`);
  },
  unlikeAnnouncement: async (id: number): Promise<void> => {
    await api.post(`/api/announcements/${id}/unlike`);
  },
  getComments: async (id: number): Promise<Comment[]> => {
    const res = await api.get<Comment[]>(`/api/announcements/${id}/comments`);
    return res.data;
  }
};
