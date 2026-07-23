import api from './api';
import { Club, ClubMember, ClubWing } from '../types';

export const clubService = {
  getAllClubs: async (): Promise<Club[]> => {
    const res = await api.get<Club[]>('/api/clubs');
    return res.data;
  },
  getClubById: async (id: number): Promise<Club> => {
    const res = await api.get<Club>(`/api/clubs/${id}`);
    return res.data;
  },
  createClub: async (club: Partial<Club>): Promise<Club> => {
    const res = await api.post<Club>('/api/clubs', club);
    return res.data;
  },
  updateClub: async (id: number, club: Partial<Club>): Promise<Club> => {
    const res = await api.put<Club>(`/api/clubs/${id}`, club);
    return res.data;
  },
  deleteClub: async (id: number): Promise<void> => {
    await api.delete(`/api/clubs/${id}`);
  },
  joinClub: async (id: number, wingId?: number): Promise<Club> => {
    const url = wingId ? `/api/clubs/${id}/join?wingId=${wingId}` : `/api/clubs/${id}/join`;
    const res = await api.post<Club>(url);
    return res.data;
  },
  leaveClub: async (id: number): Promise<Club> => {
    const res = await api.post<Club>(`/api/clubs/${id}/leave`);
    return res.data;
  },
  getClubMembers: async (id: number): Promise<ClubMember[]> => {
    const res = await api.get<ClubMember[]>(`/api/clubs/${id}/members`);
    return res.data;
  },
  addClubWing: async (id: number, wing: Partial<ClubWing>): Promise<ClubWing> => {
    const res = await api.post<ClubWing>(`/api/clubs/${id}/wings`, wing);
    return res.data;
  },
  promoteMember: async (id: number, userId: number, role: string): Promise<void> => {
    await api.put(`/api/clubs/${id}/members/${userId}/role?role=${role}`);
  }
};
