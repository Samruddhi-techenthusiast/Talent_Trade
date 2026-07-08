import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { authService } from "../services/authService";
import { tokenStorage } from "../utils/tokenStorage";
import { registerUnauthorizedHandler } from "../services/axiosInstance";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]                 = useState(null);
  const [token, setToken]               = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const storedToken = tokenStorage.getToken();
    const storedUser  = tokenStorage.getUser();
    if (storedToken && storedUser) { setToken(storedToken); setUser(storedUser); }
    setIsInitializing(false);
  }, []);

  const logout = useCallback(() => {
    tokenStorage.clear(); setToken(null); setUser(null);
  }, []);

  useEffect(() => { registerUnauthorizedHandler(logout); }, [logout]);

  const login = useCallback(async (email, password) => {
    const data = await authService.login({ email, password });
    const u = { id: data.id, email: data.email, fullName: data.fullName, role: data.role };
    tokenStorage.setToken(data.token); tokenStorage.setUser(u);
    setToken(data.token); setUser(u);
    return u;
  }, []);

  const register = useCallback(async (fullName, email, password) => {
    const data = await authService.register({ fullName, email, password });
    const u = { id: data.id, email: data.email, fullName: data.fullName, role: data.role };
    tokenStorage.setToken(data.token); tokenStorage.setUser(u);
    setToken(data.token); setUser(u);
    return u;
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: Boolean(token), isInitializing, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
