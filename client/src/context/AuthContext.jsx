import { createContext, useContext, useState, useEffect } from 'react';
import { loginUser, registerUser, fetchMe } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const bootstrap = async () => {
      const token = localStorage.getItem('smartface_token');
      const cachedUser = localStorage.getItem('smartface_user');
      if (token && cachedUser) {
        setUser(JSON.parse(cachedUser));
        try {
          const freshUser = await fetchMe();
          setUser(freshUser);
        } catch {
          // interceptor handles logout on 401
        }
      }
      setLoading(false);
    };
    bootstrap();
  }, []);

  const login = async (email, password) => {
    const data = await loginUser({ email, password });
    persist(data);
    return data;
  };

  const register = async (payload) => {
    const data = await registerUser(payload);
    persist(data);
    return data;
  };

  const persist = (data) => {
    const { token, ...userData } = data;
    localStorage.setItem('smartface_token', token);
    localStorage.setItem('smartface_user', JSON.stringify(userData));
    setUser(userData);
  };

  const refreshUser = async () => {
    const freshUser = await fetchMe();
    localStorage.setItem('smartface_user', JSON.stringify(freshUser));
    setUser(freshUser);
    return freshUser;
  };

  const logout = () => {
    localStorage.removeItem('smartface_token');
    localStorage.removeItem('smartface_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
