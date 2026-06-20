import apiClient from "./apiClient";

export const scoreAPI = {
  // ==================== LIVE SCORING ====================
  getLiveScore: (matchId) => apiClient.get(`/scores/live/${matchId}`),
  getBallByBall: (matchId) => apiClient.get(`/scores/${matchId}/ball-by-ball`),
  getMatchSummary: (matchId) => apiClient.get(`/scores/${matchId}/summary`),

  // ==================== STATISTICS ====================
  getBattingStats: (matchId) =>
    apiClient.get(`/scores/${matchId}/batting-stats`),
  getBowlingStats: (matchId) =>
    apiClient.get(`/scores/${matchId}/bowling-stats`),
  getPartnership: (matchId) => apiClient.get(`/scores/${matchId}/partnership`),

  // ==================== RUN RATE CALCULATIONS ====================
  getCurrentRunRate: (matchId) =>
    apiClient.get(`/scores/${matchId}/current-run-rate`),
  getRequiredRunRate: (matchId) =>
    apiClient.get(`/scores/${matchId}/required-run-rate`),

  // ==================== PROJECTIONS ====================
  getScoreProjection: (matchId) =>
    apiClient.get(`/scores/${matchId}/projection`),
  getWinProbability: (matchId) =>
    apiClient.get(`/scores/${matchId}/win-probability`),
};
