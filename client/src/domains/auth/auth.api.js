import { api } from '../../shared/api/httpClient.js';

export const authApi = {
  getMe: () => api.get('/api/auth/me'),
  login: (email, password) => api.post('/api/auth/login', { email, password }),
  register: ({ nombre, email, password, confirmPassword }) =>
    api.post('/api/auth/register', { nombre, email, password, confirmPassword }),
  logout: () => api.post('/api/auth/logout'),
};
