import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import { setUnauthorizedHandler } from "../api/api";

// Reads the "exp" claim (seconds) without verifying: only used to avoid
// opening the dashboard with a token the server will reject anyway.
const isExpired = (token) => {
  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    return typeof payload.exp === "number" && payload.exp * 1000 <= Date.now();
  } catch {
    return true;
  }
};

const readStoredToken = () => {
  const stored = localStorage.getItem("token");
  if (stored && isExpired(stored)) {
    localStorage.removeItem("token");
    return null;
  }
  return stored;
};

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(readStoredToken);
  const [sessionExpired, setSessionExpired] = useState(false);

  const saveToken = (token) => {
    localStorage.setItem("token", token);
    setSessionExpired(false);
    setToken(token);
  };

  const logout = useCallback(({ expired = false } = {}) => {
    localStorage.removeItem("token");
    setSessionExpired(expired);
    setToken(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => logout({ expired: true }));
    return () => setUnauthorizedHandler(() => {});
  }, [logout]);

  return (
    <AuthContext.Provider value={{ token, saveToken, logout, sessionExpired }}>
      {children}
    </AuthContext.Provider>
  );
};
