import axiosInstance from "./axiosInstance";

export const authService = {
  register: ({ fullName, email, password }) =>
    axiosInstance.post("/auth/register", { fullName, email, password }).then(r => r.data),
  login: ({ email, password }) =>
    axiosInstance.post("/auth/login", { email, password }).then(r => r.data),
};
