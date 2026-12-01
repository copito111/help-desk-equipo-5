import { api } from '../../shared/api/httpClient.js';

export const aiApi = {
  suggestCategory: (ticketId) => api.post(`/api/tickets/${ticketId}/sugerencia`),
  askAssistant: (payload) => api.post('/api/ai/assistant', payload),
  getConfig: () => api.get('/api/ai/config'),
  saveConfig: (payload) => api.put('/api/ai/config', payload),
  clearKey: () => api.del('/api/ai/config/key'),
  testConnection: (payload) => api.post('/api/ai/config/test', payload),
  listModels: (payload) => api.post('/api/ai/config/models', payload),
};
