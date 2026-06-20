import apiClient from "./apiClient";

export const playerAPI = {
  // ==================== PLAYER CRUD ====================
  createPlayer: (data) => apiClient.post("/players/create", data),
  getPlayers: () => apiClient.get("/players"),
  getPlayer: (id) => apiClient.get(`/players/${id}`),
  updatePlayer: (id, data) => apiClient.put(`/players/${id}`, data),
  deletePlayer: (id) => apiClient.delete(`/players/${id}`),
  // getPlayersByTeam: (teamId) => apiClient.get(`/team/${teamId}`),
  // ==================== PLAYER STATS ====================
  getPlayerStats: (id) => apiClient.get(`/players/${id}/stats`),
  getPlayerCareer: (id) => apiClient.get(`/players/${id}/career`),
};
