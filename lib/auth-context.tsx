import type { User } from '@/types/api';
import { router } from 'expo-router';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from './api';
import { setOnUnauthorized } from './on-unauthorized';
import { storage } from './storage';

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

interface AuthContextValue extends AuthState {
  login: (email: string, password: string) => Promise<void>;
  register: (data: { email: string; password: string; name?: string; phone?: string }) => Promise<void>;
  logout: () => Promise<void>;
  setUser: (user: User | null) => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,
  });

  const loadStoredAuth = useCallback(async () => {
    try {
      const [token, userJson] = await Promise.all([
        storage.getToken(),
        storage.getUser(),
      ]);
      if (token && userJson) {
        const user = JSON.parse(userJson) as User;
        setState({
          user,
          token,
          isLoading: false,
          isAuthenticated: true,
        });
        return;
      }
    } catch (_) {
      // ignore
    }
    setState((s) => ({ ...s, isLoading: false, isAuthenticated: false }));
  }, []);

  useEffect(() => {
    loadStoredAuth();
  }, [loadStoredAuth]);

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await authApi.login(email, password);
    const res = data as {
      accessToken?: string;
      token?: string;
      refreshToken?: string;
      user?: User;
      data?: { user?: User; accessToken?: string; refreshToken?: string };
    };
    const token = res.accessToken ?? res.token ?? res.data?.accessToken;
    const user = res.user ?? res.data?.user;
    if (!token) throw new Error('No token received');
    await storage.setToken(token);
    if (res.refreshToken ?? res.data?.refreshToken) {
      await storage.setRefreshToken((res.refreshToken ?? res.data?.refreshToken) as string);
    }
    if (user) {
      await storage.setUser(JSON.stringify(user));
    }
    setState({
      user: user ?? null,
      token,
      isLoading: false,
      isAuthenticated: true,
    });
    router.replace('/(tabs)');
  }, []);

  const register = useCallback(
    async (data: { email: string; password: string; name?: string; phone?: string }) => {
      const { data: res } = await authApi.register(data);
      const d = res as { accessToken?: string; token?: string; user?: User; data?: { user?: User; accessToken?: string } };
      const token = d.accessToken ?? d.token ?? d.data?.accessToken;
      const user = d.user ?? d.data?.user;
      if (token) {
        await storage.setToken(token);
        if (user) await storage.setUser(JSON.stringify(user));
        setState({
          user: user ?? null,
          token,
          isLoading: false,
          isAuthenticated: true,
        });
        router.replace('/(tabs)');
      } else {
        router.replace('/(auth)/login');
      }
    },
    []
  );

  const logout = useCallback(async () => {
    await storage.clearAll();
    setState({
      user: null,
      token: null,
      isLoading: false,
      isAuthenticated: false,
    });
    router.replace('/(auth)/login');
  }, []);

  useEffect(() => {
    setOnUnauthorized(() => {
      logout();
    });
    return () => setOnUnauthorized(null);
  }, [logout]);

  const setUser = useCallback((user: User | null) => {
    setState((s) => ({ ...s, user }));
    if (user) storage.setUser(JSON.stringify(user));
  }, []);

  const refreshUser = useCallback(async () => {
    const userJson = await storage.getUser();
    if (userJson) {
      setState((s) => ({ ...s, user: JSON.parse(userJson) as User }));
    }
  }, []);

  const value: AuthContextValue = {
    ...state,
    login,
    register,
    logout,
    setUser,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
