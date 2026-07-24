import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://856d1ab2c3ff8b.lhr.life',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
