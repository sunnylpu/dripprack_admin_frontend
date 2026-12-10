import { apiClient } from '../../lib/apiClient.js';

export const projectApi = {
  async getAdminProjects() {
    const res = await apiClient.get('/projects/admin/all');
    return Array.isArray(res) ? res : res?.projects || [];
  },

  async createProject(payload) {
    return apiClient.post('/projects', payload);
  },

  async updateProject(id, payload) {
    return apiClient.patch(`/projects/${id}`, payload);
  },

  async deleteProject(id) {
    return apiClient.delete(`/projects/${id}`);
  }
};
