import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import api, { ADMIN_KEY, TOKEN_KEY, clearAuthStorage, getStoredToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try {
      const raw = localStorage.getItem(ADMIN_KEY) || sessionStorage.getItem(ADMIN_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const logout = useCallback(async () => {
    try {
      if (getStoredToken()) {
        await api.post("/api/auth/logout");
      }
    } catch {
      // Ignore network errors during sign-out
    } finally {
      clearAuthStorage();
      setAdmin(null);
    }
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => {
      setAdmin(null);
    };
    window.addEventListener("storepro:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("storepro:unauthorized", handleUnauthorized);
  }, []);

  useEffect(() => {
    async function verifySession() {
      const token = getStoredToken();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const res = await api.get("/api/auth/me");
        setAdmin(res.data);
      } catch {
        clearAuthStorage();
        setAdmin(null);
      } finally {
        setLoading(false);
      }
    }
    verifySession();
  }, []);

  const login = async (email, password, rememberMe = false) => {
    const res = await api.post("/api/auth/login", {
      email,
      password,
      remember_me: rememberMe,
    });
    const { access_token, admin: adminData } = res.data;
    clearAuthStorage();
    const store = rememberMe ? localStorage : sessionStorage;
    store.setItem(TOKEN_KEY, access_token);
    store.setItem(ADMIN_KEY, JSON.stringify(adminData));
    setAdmin(adminData);
    return adminData;
  };

  const register = async (fullName, email, password, confirmPassword) => {
    const res = await api.post("/api/auth/register", {
      full_name: fullName,
      email,
      password,
      confirm_password: confirmPassword,
    });
    const { access_token, admin: adminData } = res.data;
    clearAuthStorage();
    sessionStorage.setItem(TOKEN_KEY, access_token);
    sessionStorage.setItem(ADMIN_KEY, JSON.stringify(adminData));
    setAdmin(adminData);
    return adminData;
  };

  return (
    <AuthContext.Provider
      value={{ admin, loading, isAuthenticated: Boolean(admin), login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
