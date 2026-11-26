import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, setInMemoryToken } from '../lib/api';
import type { UserProfile } from '../shared/types';

interface AuthContextValue {
  user: UserProfile | null;
  loading: boolean;
  siteMode: 'dark' | 'light';
  toggleSiteMode: () => void;
  setSiteMode: (mode: 'dark' | 'light') => void;
  login: (identifier: string, password: string) => Promise<UserProfile>;
  signup: (payload: {
    username: string;
    email: string;
    password: string;
    displayName?: string;
  }) => Promise<UserProfile>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUser: React.Dispatch<React.SetStateAction<UserProfile | null>>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [siteMode, setSiteModeState] = useState<'dark' | 'light'>('dark');

  const applyHtmlTheme = useCallback((mode: 'dark' | 'light') => {
    const root = document.documentElement;
    if (mode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, []);

  const setSiteMode = useCallback(
    (mode: 'dark' | 'light') => {
      setSiteModeState(mode);
      applyHtmlTheme(mode);
    },
    [applyHtmlTheme]
  );

  const toggleSiteMode = useCallback(() => {
    setSiteModeState((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      applyHtmlTheme(next);
      return next;
    });
  }, [applyHtmlTheme]);

  const refreshUser = useCallback(async () => {
    try {
      const res = await apiRequest<{ user: UserProfile | null }>('/api/auth/me');
      setUser(res.user);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    applyHtmlTheme('dark');
    refreshUser();
  }, [applyHtmlTheme, refreshUser]);

  const login = useCallback(async (identifier: string, password: string) => {
    const res = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/login', {
      method: 'POST',
      body: { identifier, password },
    });
    setInMemoryToken(res.token);
    setUser(res.user);
    return res.user;
  }, []);

  const signup = useCallback(
    async (payload: { username: string; email: string; password: string; displayName?: string }) => {
      const res = await apiRequest<{ token: string; user: UserProfile }>('/api/auth/signup', {
        method: 'POST',
        body: payload,
      });
      setInMemoryToken(res.token);
      setUser(res.user);
      return res.user;
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } finally {
      setInMemoryToken(null);
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        siteMode,
        toggleSiteMode,
        setSiteMode,
        login,
        signup,
        logout,
        refreshUser,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
