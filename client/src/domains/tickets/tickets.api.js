import { api } from '../../shared/api/httpClient.js';

export const ticketsApi = {
  list: (estado = '') => {
    const query = estado ? `?estado=${estado}` : '';
    return api.get(`/api/tickets${query}`);
  },
  getDetail: (id) => api.get(`/api/tickets/${id}`),
  create: ({ asunto, descripcion }) => api.post('/api/tickets', { asunto, descripcion }),
  update: (id, { asunto, descripcion }) => api.patch(`/api/tickets/${id}`, { asunto, descripcion }),
  cancel: (id) => api.del(`/api/tickets/${id}`),
  take: (id) => api.post(`/api/tickets/${id}/tomar`),
  resolve: (id) => api.post(`/api/tickets/${id}/resolver`),
  updateCategory: (id, categoria) => api.patch(`/api/tickets/${id}/categoria`, { categoria }),
};
