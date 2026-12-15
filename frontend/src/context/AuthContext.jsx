import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService';
import { useTheme } from './ThemeContext';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const { setTheme } = useTheme();
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem('growsync_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedTheme = user?.preferences?.theme;
    if (savedTheme === 'light' || savedTheme === 'dark') {
      setTheme(savedTheme);
    }
  }, [setTheme, user?.preferences?.theme]);

  const loadUser = useCallback(async () => {
    const savedToken = localStorage.getItem('growsync_token');
    if (!savedToken) {
      setLoading(false);
      return;
    }
    try {
      const data = await fetchCurrentUser();
      setUser(data.user);
    } catch {
      localStorage.removeItem('growsync_token');
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUser();
  }, [loadUser]);

  const login = async (credentials) => {
    const data = await loginUser(credentials);
    localStorage.setItem('growsync_token', data.token);
    setToken(data.token);
    setUser(data.user);
    toast.success(`Signed in as ${data.user.name}`);
    return data;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    localStorage.setItem('growsync_token', data.token);
    setToken(data.token);
    setUser(data.user);
    toast.success('Account created');
    return data;
  };

  const logout = async () => {
    try {
      await logoutUser();
    } catch {
      // Clear local session even if server call fails
    }
    localStorage.removeItem('growsync_token');
    setToken(null);
    setUser(null);
    toast.success('Signed out successfully');
  };

  const setAuthSession = (newToken, newUser) => {
    if (newToken) {
      localStorage.setItem('growsync_token', newToken);
      setToken(newToken);
    }
    if (newUser) {
      setUser(newUser);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        setUser,
        setAuthSession,
        refreshUser: loadUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
};
