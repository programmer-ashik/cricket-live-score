import apiClient from "./apiClient";

export const tournamentAPI = {
  // ==================== TOURNAMENT CRUD ====================
  createTournament: (data) => apiClient.post("/tournaments", data),
  getTournaments: () => apiClient.get("/tournaments"),
  getTournament: (id) => apiClient.get(`/tournaments/${id}`),
  updateTournament: (id, data) => apiClient.put(`/tournaments/${id}`, data),
  deleteTournament: (id) => apiClient.delete(`/tournaments/${id}`),

  // ==================== TOURNAMENT TEAMS ====================
  addTeamToTournament: (tournamentId, teamId) =>
    apiClient.post(`/tournaments/${tournamentId}/teams/${teamId}`),
  removeTeamFromTournament: (tournamentId, teamId) =>
    apiClient.delete(`/tournaments/${tournamentId}/teams/${teamId}`),

  // ==================== TOURNAMENT MATCHES ====================
  addMatchToTournament: (tournamentId, matchId) =>
    apiClient.post(`/tournaments/${tournamentId}/matches/${matchId}`),
  removeMatchFromTournament: (tournamentId, matchId) =>
    apiClient.delete(`/tournaments/${tournamentId}/matches/${matchId}`),

  // ==================== TOURNAMENT STANDINGS ====================
  getPointsTable: (tournamentId) =>
    apiClient.get(`/tournaments/${tournamentId}/points-table`),
  getTournamentStats: (tournamentId) =>
    apiClient.get(`/tournaments/${tournamentId}/stats`),
  getTopPerformers: (tournamentId) =>
    apiClient.get(`/tournaments/${tournamentId}/top-performers`),
};
