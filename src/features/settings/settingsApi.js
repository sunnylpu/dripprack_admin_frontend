import { apiClient } from '../../lib/apiClient.js';

export const settingsApi = {
  async getSettings() {
    const res = await apiClient.get('/settings');
    return res?.settings || res;
  },

  async updateSettings(payload) {
    const res = await apiClient.put('/settings', payload);
    return res?.settings || res;
  },

  async getNewsletterSubscribers() {
    const res = await apiClient.get('/newsletter/subscribers');
    return res?.subscribers || [];
  }
};
