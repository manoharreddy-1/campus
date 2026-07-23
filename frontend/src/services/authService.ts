import api from './api';
import { User, LoginRequest, SignupRequest } from '../types';

export const authService = {
  login: async (data: LoginRequest): Promise<User> => {
    const res = await api.post<User>('/api/auth/login', data);
    return res.data;
  },
  signup: async (data: SignupRequest): Promise<User> => {
    const res = await api.post<User>('/api/auth/signup', data);
    return res.data;
  },
  logout: async (): Promise<void> => {
    await api.post('/api/auth/logout');
  },
  getSession: async (): Promise<User> => {
    const res = await api.get<User>('/api/auth/session');
    return res.data;
  },
  updateProfile: async (bio: string, picUrl: string, github: string, linkedin: string, contact: string): Promise<User> => {
    const res = await api.put<User>('/api/users/profile', {
      bio,
      profilePicUrl: picUrl,
      githubLink: github,
      linkedinLink: linkedin,
      contactNumber: contact,
    });
    return res.data;
  },
  getAllStudents: async (): Promise<User[]> => {
    const res = await api.get<User[]>('/api/users/students');
    return res.data;
  }
};
