import api from './api.js';

// Battle API service for dashboard
export const battleAPI = {
    // Get all battle sessions with stats for admin dashboard
    getAllBattleSessions: async (params = {}) => {
        const { page = 1, limit = 50, status, result, walletId } = params;
        const response = await api.get('/battle/admin/sessions', {
            params: { page, limit, status, result, walletId }
        });
        return response.data;
    },

    // Get battle statistics
    getBattleStats: async () => {
        const response = await api.get('/battle/admin/sessions', {
            params: { limit: 1 } // Just get stats, minimal data
        });
        return response.data.stats;
    },

    // Get user's battle history
    getUserBattleHistory: async (walletId, params = {}) => {
        const { page = 1, limit = 20 } = params;
        const response = await api.get(`/battle/sessions/${walletId}/history`, {
            params: { page, limit }
        });
        return response.data;
    },

    // Get all bots
    getAllBots: async () => {
        const response = await api.get('/battle/bots');
        return response.data;
    },

    // Get active sessions
    getActiveSessions: async () => {
        const response = await api.get('/battle/sessions');
        return response.data;
    }
};

export default battleAPI;