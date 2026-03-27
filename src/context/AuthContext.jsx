import { createContext, useContext, useEffect, useState } from "react";
import api from "../services/api";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
 
  useEffect(() => {
    const storedUserId = localStorage.getItem("userId");

    if (!storedUserId) {
      setUser(null);
      setLoading(false);
      return;
    }

    api.get(`/users/${storedUserId}`)
      .then((res) => {
        setUser(res.data || null);
      })
      .catch((err) => {
        console.error("Auth load failed:", err);
        localStorage.removeItem("userId");
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);
  
  const login = async (email, password) => {
    try {
      const res = await api.get("/users");

      const foundUser = res.data.find(
        (u) => u.email === email && u.password === password
      ); 
      
      if (!foundUser) {
        throw new Error("Invalid credentials");

      }

      setUser(foundUser);
      localStorage.setItem("userId", foundUser.id);

      return foundUser;
    } catch (error) {
      console.error("Login failed:", error);
      throw error;
    }
  };

  
  const logout = () => {
    setUser(null);
    localStorage.removeItem("userId");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setUser,  
        login,
        logout,
        loading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  return useContext(AuthContext);
};
