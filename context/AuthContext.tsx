'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { safeParseJsonResponse } from '@/app/applet/lib/api-helper';

export interface UserSettings {
  routerUrl?: string;
  model?: string;
  apiKey?: string;
  defaultLeague?: string;
  favoriteBookmaker?: string;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  settings?: UserSettings;
  created_at: string;
  updated_at: string;
}

interface AuthContextType {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, name: string, password: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  updateSettings: (newSettings: Partial<UserSettings>) => Promise<{ success: boolean; error?: string }>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const storedToken = typeof window !== 'undefined' ? localStorage.getItem('sports_ai_jwt_token') : null;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (storedToken) {
        headers['Authorization'] = `Bearer ${storedToken}`;
        setToken(storedToken);
      }

      const res = await fetch('/api/auth/me', { headers });
      const parsed = await safeParseJsonResponse(res);
      const data = parsed.data || {};
      if (parsed.ok && data.success && data.user) {
        setUser(data.user);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let isCancelled = false;

    const loadUser = async () => {
      try {
        const storedToken = typeof window !== 'undefined' ? localStorage.getItem('sports_ai_jwt_token') : null;
        if (storedToken && !isCancelled) {
          setToken(storedToken);
        }
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (storedToken) {
          headers['Authorization'] = `Bearer ${storedToken}`;
        }

        const res = await fetch('/api/auth/me', { headers });
        const parsed = await safeParseJsonResponse(res);
        const data = parsed.data || {};
        if (!isCancelled) {
          if (parsed.ok && data.success && data.user) {
            setUser(data.user);
          } else {
            setUser(null);
          }
        }
      } catch {
        if (!isCancelled) setUser(null);
      } finally {
        if (!isCancelled) setIsLoading(false);
      }
    };

    loadUser();

    return () => {
      isCancelled = true;
    };
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const parsed = await safeParseJsonResponse(res);
      const data = parsed.data || {};

      if (parsed.ok && data.success && data.user) {
        setUser(data.user);
        setToken(data.token);
        if (typeof window !== 'undefined') {
          localStorage.setItem('sports_ai_jwt_token', data.token);
          // If user has saved settings, sync them with local configuration
          if (data.user.settings) {
            localStorage.setItem('analysis_router_config', JSON.stringify({
              url: data.user.settings.routerUrl || 'http://localhost:20128',
              apiKey: data.user.settings.apiKey || '',
              model: data.user.settings.model || 'gh/gpt-4o-mini',
            }));
          }
        }
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Eroare la autentificare.' };
      }
    } catch (err: unknown) {
      return { success: false, error: (err as Error).message || 'Eroare de rețea.' };
    }
  };

  const register = async (email: string, name: string, password: string) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, password }),
      });
      const parsed = await safeParseJsonResponse(res);
      const data = parsed.data || {};

      if (parsed.ok && data.success && data.user) {
        setUser(data.user);
        setToken(data.token);
        if (typeof window !== 'undefined') {
          localStorage.setItem('sports_ai_jwt_token', data.token);
        }
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Eroare la înregistrare.' };
      }
    } catch (err: unknown) {
      return { success: false, error: (err as Error).message || 'Eroare de rețea.' };
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    setUser(null);
    setToken(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('sports_ai_jwt_token');
    }
  };

  const updateSettings = async (newSettings: Partial<UserSettings>) => {
    try {
      const storedToken = typeof window !== 'undefined' ? localStorage.getItem('sports_ai_jwt_token') : null;
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (storedToken) {
        headers['Authorization'] = `Bearer ${storedToken}`;
      }

      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers,
        body: JSON.stringify({ settings: newSettings }),
      });

      const parsed = await safeParseJsonResponse(res);
      const data = parsed.data || {};
      if (parsed.ok && data.success) {
        if (user) {
          setUser({
            ...user,
            settings: { ...user.settings, ...newSettings },
          });
        }
        return { success: true };
      } else {
        return { success: false, error: data.error };
      }
    } catch (err: unknown) {
      return { success: false, error: (err as Error).message };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        login,
        register,
        logout,
        updateSettings,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
