import React, { createContext, useContext, useEffect, useState } from "react";
import api from "./api";
const C = createContext(null);
export const useAuth = () => useContext(C);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true);
  useEffect(() => {
    if (localStorage.getItem("rn_token"))
      api
        .get("/auth/me")
        .then((x) => setUser(x.data.user))
        .catch(() => localStorage.removeItem("rn_token"))
        .finally(() => setLoading(false));
    else setLoading(false);
  }, []);
  const login = async (data) => {
    const r = await api.post("/auth/login", data);
    localStorage.setItem("rn_token", r.data.token);
    setUser(r.data.user);
    return r.data.user;
  };
  const register = async (data) => {
    const r = await api.post("/auth/register", data);
    localStorage.setItem("rn_token", r.data.token);
    setUser(r.data.user);
    return r.data.user;
  };
  const logout = () => {
    localStorage.removeItem("rn_token");
    setUser(null);
  };
  return (
    <C.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </C.Provider>
  );
}
