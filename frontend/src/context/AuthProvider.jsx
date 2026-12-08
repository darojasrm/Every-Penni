import { useCallback, useEffect, useState } from "react";
import { AuthContext } from "./AuthContext";
import { setUnauthorizedHandler } from "../api/api";

// Reads the token's claims without verifying them: only used for display
// (email in the account menu) and to skip tokens that have already expired.
const readClaims = (token) => {
  try {
    return JSON.parse(atob(token.split(".")[1]));
  } catch {
    return null;
  }
};

const isExpired = (token) => {
  const claims = readClaims(token);
  if (!claims) return true;
  return typeof claims.exp === "number" && claims.exp * 1000 <= Date.now();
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
    <AuthContext.Provider
      value={{
        token,
        saveToken,
        logout,
        sessionExpired,
        userEmail: token ? readClaims(token)?.email || "" : "",
        // Demo accounts carry demo: true in their token (see POST /auth/demo).
        isDemo: token ? readClaims(token)?.demo === true : false,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
