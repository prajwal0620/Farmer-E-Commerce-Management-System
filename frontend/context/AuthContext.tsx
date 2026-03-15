"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";
import type { AuthResponse } from "@/services/api";

export type Role = "farmer" | "admin";

export type User = {
  id: number;
  role: Role;
  name?: string;
  phone?: string;
  email?: string;
  locationName?: string;
  lat?: number;
  lon?: number;
};

type AuthContextType = {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  loginFromAuth: (res: AuthResponse) => void;
  logout: () => void;
  setLocation: (loc: {
    locationName?: string;
    lat?: number;
    lon?: number;
  }) => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const STORAGE_KEY = "farmerPortalAuth";

type StoredAuth = {
  user: User;
  token: string;
};

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore auth from localStorage on first load
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredAuth;
        setUser(parsed.user);
        setToken(parsed.token);
        // keep axios interceptor in sync
        localStorage.setItem("farmerPortalToken", parsed.token);
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("farmerPortalToken");
    } finally {
      setLoading(false);
    }
  }, []);

  const persist = (u: User | null, t: string | null) => {
    if (typeof window === "undefined") return;
    if (u && t) {
      const data: StoredAuth = { user: u, token: t };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      localStorage.setItem("farmerPortalToken", t);
    } else {
      localStorage.removeItem(STORAGE_KEY);
      localStorage.removeItem("farmerPortalToken");
    }
  };

  const loginFromAuth = (res: AuthResponse) => {
    const role: Role = res.role === "ADMIN" ? "admin" : "farmer";
    const u: User = {
      id: res.id,
      role,
      name: res.name || undefined,
      phone: res.phone || undefined,
      email: res.email || undefined,
    };
    setUser(u);
    setToken(res.token);
    persist(u, res.token);
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    persist(null, null);
  };

  const setLocation = (loc: {
    locationName?: string;
    lat?: number;
    lon?: number;
  }) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated: User = { ...prev, ...loc };
      persist(updated, token);
      return updated;
    });
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!user && !!token,
        loading,
        loginFromAuth,
        logout,
        setLocation,
      }}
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