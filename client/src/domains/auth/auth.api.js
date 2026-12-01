import { api } from '../../shared/api/httpClient.js';

export const authApi = {
  getMe: () => api.get('/api/auth/me'),
  login: (email, password) => api.post('/api/auth/login', { email, password }),
  logout: () => api.post('/api/auth/logout'),
};
