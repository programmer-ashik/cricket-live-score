import apiClient from "./apiClient";

export const authAPI = {
  // ==================== AUTHENTICATION ====================
  login: (credentials) => apiClient.post("/auth/login", credentials),
  register: (userData) => apiClient.post("/auth/register", userData),
  logout: () => apiClient.post("/auth/logout"),

  // ==================== USER MANAGEMENT ====================
  getCurrentUser: () => apiClient.get("/auth/me"),
  updateProfile: (data) => apiClient.put("/auth/profile", data),
  changePassword: (data) => apiClient.post("/auth/change-password", data),

  // ==================== PASSWORD RESET ====================
  forgotPassword: (email) => apiClient.post("/auth/forgot-password", { email }),
  resetPassword: (token, password) =>
    apiClient.post(`/auth/reset-password/${token}`, { password }),
};
