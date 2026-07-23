import api from './api';
import { Event, EventCategory, Registration } from '../types';

export const eventService = {
  getAllEvents: async (): Promise<Event[]> => {
    const res = await api.get<Event[]>('/api/events');
    return res.data;
  },
  getEventById: async (id: number): Promise<Event> => {
    const res = await api.get<Event>(`/api/events/${id}`);
    return res.data;
  },
  createEvent: async (event: Partial<Event>): Promise<Event> => {
    const res = await api.post<Event>('/api/events', event);
    return res.data;
  },
  updateEvent: async (id: number, event: Partial<Event>): Promise<Event> => {
    const res = await api.put<Event>(`/api/events/${id}`, event);
    return res.data;
  },
  deleteEvent: async (id: number): Promise<void> => {
    await api.delete(`/api/events/${id}`);
  },
  registerForEvent: async (id: number): Promise<Event> => {
    const res = await api.post<Event>(`/api/events/${id}/register`);
    return res.data;
  },
  cancelRegistration: async (id: number): Promise<Event> => {
    const res = await api.post<Event>(`/api/events/${id}/unregister`);
    return res.data;
  },
  bookmarkEvent: async (id: number): Promise<Event> => {
    const res = await api.post<Event>(`/api/events/${id}/bookmark`);
    return res.data;
  },
  unbookmarkEvent: async (id: number): Promise<Event> => {
    const res = await api.post<Event>(`/api/events/${id}/unbookmark`);
    return res.data;
  },
  submitFeedback: async (id: number, rating: number, comment: string): Promise<void> => {
    await api.post(`/api/events/${id}/feedback`, { rating, comment });
  },
  getEventRegistrations: async (id: number): Promise<Registration[]> => {
    const res = await api.get<Registration[]>(`/api/events/${id}/registrations`);
    return res.data;
  },
  markAttendance: async (id: number, userId: number, status: 'PRESENT' | 'ABSENT'): Promise<void> => {
    await api.put(`/api/events/${id}/registrations/${userId}/attendance?status=${status}`);
  },
  getBookmarkedEvents: async (): Promise<Event[]> => {
    const res = await api.get<Event[]>('/api/events/bookmarked');
    return res.data;
  },
  getRegisteredEvents: async (): Promise<Event[]> => {
    const res = await api.get<Event[]>('/api/events/registered');
    return res.data;
  },
  getEventCategories: async (): Promise<EventCategory[]> => {
    const res = await api.get<EventCategory[]>('/api/events/categories');
    return res.data;
  },
  createCategory: async (category: Partial<EventCategory>): Promise<EventCategory> => {
    const res = await api.post<EventCategory>('/api/events/categories', category);
    return res.data;
  }
};
