import apiClient from "./apiClient";

export const teamAPI = {
  // ==================== TEAM CRUD ====================
  createTeam: (data) => apiClient.post("/teams/create", data),
  getTeams: () => apiClient.get("/teams"),
  getTeam: (id) => apiClient.get(`/teams/${id}`),
  updateTeam: (id, data) => apiClient.put(`/teams/update/${id}`, data),
  deleteTeam: (id) => apiClient.delete(`/teams/delete/${id}`),

  // ==================== TEAM PLAYERS ====================
  addPlayerToTeam: (teamId, playerId) =>
    apiClient.post(`/teams/${teamId}/players/${playerId}`),
  removePlayerFromTeam: (teamId, playerId) =>
    apiClient.delete(`/teams/${teamId}/players/${playerId}`),
  setTeamCaptain: (teamId, playerId) =>
    apiClient.post(`/teams/${teamId}/captain/${playerId}`),
  // getTeamPlayers: (id) => apiClient.get(`/teams/${id}`),
  // ==================== TEAM STATS ====================
  getTeamStats: (id) => apiClient.get(`/teams/${id}/stats`),
  getTeamMatches: (id) => apiClient.get(`/teams/${id}/matches`),
};
