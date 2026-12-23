import { useCallback, useEffect, useState } from 'react';
import {
  deleteMe,
  loginUser,
  logoutUser,
  refreshSession,
  registerUser,
  setAccessToken,
  setAuthFailureHandler,
  updateMe,
} from '../api/apiClient';
import { AuthContext } from './useAuth';

const SESSION_HINT_KEY = 'salugu360_has_session';

function setSessionHint(active) {
  try {
    if (active) window.localStorage.setItem(SESSION_HINT_KEY, '1');
    else window.localStorage.removeItem(SESSION_HINT_KEY);
  } catch {
    // Ignore storage access errors in restricted browsers.
  }
}

function hasSessionHint() {
  try {
    return window.localStorage.getItem(SESSION_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  const clearSession = useCallback(() => {
    setAccessToken(null);
    setUser(null);
    setSessionHint(false);
  }, []);

  useEffect(() => {
    setAuthFailureHandler(clearSession);
    return () => setAuthFailureHandler(null);
  }, [clearSession]);

  // Restore session silently via HttpOnly refresh cookie only when a session hint exists
  // (avoids noisy 401 network/console entries for anonymous public visitors).
  useEffect(() => {
    if (!hasSessionHint()) {
      setInitializing(false);
      return undefined;
    }
    let active = true;
    (async () => {
      try {
        const result = await refreshSession();
        if (active && result?.accessToken && result?.user) {
          setAccessToken(result.accessToken);
          setUser(result.user);
        }
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setInitializing(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [clearSession]);

  const login = useCallback(async (credentials) => {
    const result = await loginUser(credentials);
    setAccessToken(result.accessToken);
    setUser(result.user);
    setSessionHint(true);
    return result.user;
  }, []);

  const register = useCallback(async (payload) => {
    const result = await registerUser(payload);
    setAccessToken(result.accessToken);
    setUser(result.user);
    setSessionHint(true);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const updateProfile = useCallback(async (payload) => {
    const updated = await updateMe(payload);
    setUser(updated);
    return updated;
  }, []);

  const deleteAccount = useCallback(async () => {
    await deleteMe();
    clearSession();
  }, [clearSession]);

  const value = {
    user,
    isAuthenticated: Boolean(user),
    initializing,
    login,
    register,
    logout,
    updateProfile,
    deleteAccount,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
