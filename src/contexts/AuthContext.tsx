import React, { createContext, useContext, useState, useEffect } from "react";
import api from "../services/api";

// 1. Data types for our context
interface User {
  id: number;
  email: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (token: string) => Promise<void>;
  logout: () => void;
}

// 2. Create the Context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// 3. Create the Provider Component that wraps our whole app
export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // When the app first loads, check if they already have a token saved
  useEffect(() => {
    const fetchUser = async () => {
      const token = localStorage.getItem("pulsecheck_token");
      if (token) {
        try {
          // Verify the token is still valid by asking the backend who we are
          const response = await api.get("/auth/me");
          setUser(response.data);
        } catch (error) {
          console.error("Token expired or invalid");
          localStorage.removeItem("pulsecheck_token");
        }
      }
      setLoading(false); // We finished checking
    };

    fetchUser();
  }, []);

  // Call this when the user successfully submits the login form
  const login = async (token: string) => {
    localStorage.setItem("pulsecheck_token", token);
    const response = await api.get("/auth/me");
    setUser(response.data);
  };

  // Call this when the user clicks "Log Out"
  const logout = () => {
    localStorage.removeItem("pulsecheck_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// 4. Create a custom hook so any component can easily grab the auth state
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
