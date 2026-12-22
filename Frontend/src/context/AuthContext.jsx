// src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  getCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from "../api/auth.js";
import { saveTalk, unsaveTalk } from "../api/saved.js";

const TOKEN_KEY = "lumen_auth_token";
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    getCurrentUser(token)
      .then(({ user: currentUser }) => {
        if (!cancelled) setUser(currentUser);
      })
      .catch(() => {
        if (!cancelled) {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  const persistSession = useCallback(({ token: nextToken, user: nextUser }) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback(
    async (credentials) => {
      const data = await loginUser(credentials);
      persistSession(data);
      return data.user;
    },
    [persistSession]
  );

  const register = useCallback(
    async (details) => {
      const data = await registerUser(details);
      persistSession(data);
      return data.user;
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    const currentToken = token;
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    if (currentToken) {
      await logoutUser(currentToken).catch(() => {});
    }
  }, [token]);

  const isTalkSaved = useCallback(
    (videoId) => Boolean(user?.savedTalks?.includes(videoId)),
    [user]
  );

  const toggleSaveTalk = useCallback(
    async (videoId) => {
      if (!token) {
        throw new Error("Authentication required");
      }
      const currentlySaved = user?.savedTalks?.includes(videoId);
      const { savedTalks } = currentlySaved
        ? await unsaveTalk(videoId, token)
        : await saveTalk(videoId, token);

      setUser((prev) => (prev ? { ...prev, savedTalks } : prev));
      return !currentlySaved;
    },
    [token, user]
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isTalkSaved,
        toggleSaveTalk,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return ctx;
}
