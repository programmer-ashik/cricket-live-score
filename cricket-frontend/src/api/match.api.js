import apiClient from "./apiClient";

export const matchAPI = {
  // ==================== MATCH CRUD ====================
  createMatch: (data) => apiClient.post("/matches/create", data),
  getMatches: (params) => apiClient.get("/matches", { params }),
  getMatch: (id) => apiClient.get(`/matches/${id}/control`),
  getMatchScorecard: (id) => apiClient.get(`/matches/${id}/scorecard`),
  getMatchCommentary: (id, limit = 20) =>
    apiClient.get(`/matches/${id}/commentary`, { params: { limit } }),

  // ==================== MATCH CONTROL ====================
  startMatch: (id) => apiClient.post(`/matches/${id}/start`),
  pauseMatch: (id) => apiClient.post(`/matches/${id}/pause`),
  endMatch: (id) => apiClient.post(`/matches/${id}/end`),
  switchInnings: (id) => apiClient.post(`/matches/${id}/switch-innings`),
  updateMatchStatus: (id, status) =>
    apiClient.patch(`/matches/${id}/status`, { status }),
  conductToss: (id, data) =>
    apiClient.patch(`/matches/conduct-toss/${id}`, data),

  // ==================== SCORING OPERATIONS ====================
  addBall: (id, ballData) => apiClient.post(`/matches/${id}/ball`, ballData),
  undoLastBall: (id) => apiClient.post(`/matches/${id}/undo`),

  // ==================== SQUAD & PLAYERS ====================
  setSquad: (id, data) => apiClient.post(`/matches/${id}/squad`, data),
  setLivePlayers: (id, data) =>
    apiClient.post(`/matches/${id}/live-players`, data),
};
