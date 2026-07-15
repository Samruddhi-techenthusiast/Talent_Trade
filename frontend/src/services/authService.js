import axiosInstance from "./axiosInstance";

/**
 * Auth API service.
 * All calls go through axiosInstance which auto-attaches the JWT Bearer token.
 * These are the raw API calls — state management lives in AuthContext.
 */
export const authService = {

  register: (data) =>
      axiosInstance.post("/auth/register", data).then((r) => r.data),

  login: (data) =>
      axiosInstance.post("/auth/login", data).then((r) => r.data),

  verifyEmail: (token) =>
      axiosInstance.post("/auth/verify-email", { token }).then((r) => r.data),

  resendVerification: (email) =>
      axiosInstance.post("/auth/resend-verification", { email }).then((r) => r.data),

  forgotPassword: (email) =>
      axiosInstance.post("/auth/forgot-password", { email }).then((r) => r.data),

  resetPassword: (data) =>
      axiosInstance.post("/auth/reset-password", data).then((r) => r.data),
};
