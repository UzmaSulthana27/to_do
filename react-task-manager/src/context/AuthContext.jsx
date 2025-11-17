import React, { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);
const KEY = "todo_token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem(KEY));
  const [user, setUser] = useState(null);

  useEffect(() => {
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setUser(payload);
      } catch {
        setUser(null);
      }
    }
  }, [token]);

  function saveToken(t) {
    localStorage.setItem(KEY, t);
    setToken(t);
  }

  function logout() {
    localStorage.removeItem(KEY);
    setToken(null);
  }

  return (
    <AuthContext.Provider value={{ token, saveToken, logout, user }}>
      {children}
    </AuthContext.Provider>
  );
}
