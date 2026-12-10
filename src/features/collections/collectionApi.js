import { apiClient } from '../../lib/apiClient.js';

export const collectionApi = {
  async getAdminCollections() {
    const res = await apiClient.get('/collections/admin/all');
    return Array.isArray(res) ? res : res?.collections || [];
  },

  async createCollection(payload) {
    return apiClient.post('/collections', payload);
  },

  async updateCollection(id, payload) {
    return apiClient.patch(`/collections/${id}`, payload);
  },

  async deleteCollection(id) {
    return apiClient.delete(`/collections/${id}`);
  }
};
