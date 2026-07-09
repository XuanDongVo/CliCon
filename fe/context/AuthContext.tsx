"use client";

import {
  createContext,
  useContext,
  useCallback,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { apiClient } from "@/lib/api-client";
import { type AuthContextType } from "@/types/auth";

const AuthContext = createContext<AuthContextType | undefined>(undefined);

type LogoutOptions = {
  redirectTo?: string | null;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const refreshAuth = useCallback(async () => {
    try {
      setLoading(true);
      await apiClient.get("/auth/me");
      setIsAuthenticated(true);
    } catch {
      setIsAuthenticated(false);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(async (options?: LogoutOptions) => {
    try {
      await apiClient.post("/auth/logout");
    } catch {}

    setIsAuthenticated(false);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event('auth:logout'))
    }

    if (typeof window !== "undefined" && options?.redirectTo !== null) {
      window.location.href = options?.redirectTo || "/user/auth/signin";
    }
  }, []);

  useEffect(() => {
    refreshAuth();
  }, [refreshAuth]);

  useEffect(() => {
    const handleLogout = () => setIsAuthenticated(false);
    const handleLogin = () => {
      refreshAuth()
    }

    window.addEventListener("auth:login", handleLogin);
    window.addEventListener("auth:logout", handleLogout);

    return () => {
      window.removeEventListener("auth:login", handleLogin);
      window.removeEventListener("auth:logout", handleLogout);
    }
  }, [refreshAuth]);

  const value: AuthContextType = {
    isAuthenticated,
    loading,
    refreshAuth,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }

  return context;
}
