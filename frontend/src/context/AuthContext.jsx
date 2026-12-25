import React, { createContext, useState, useEffect, useContext } from 'react';
import axios from 'axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  // Initialize session state from LocalStorage on load
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
      // Setup Axios authorization header default configurations
      axios.defaults.headers.common['Authorization'] = `Bearer ${savedToken}`;
    }
    setLoading(false);
  }, []);

  /**
   * Log User in and distribute JWT tokens.
   */
  const login = async (email, password) => {
    try {
      const response = await axios.post('http://localhost:8080/api/auth/login', { email, password });
      const { token, id, name, role } = response.data;
      
      setToken(token);
      const userProfile = { id, name, email, role };
      setUser(userProfile);

      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userProfile));
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      return { success: true };
    } catch (err) {
      const errorMsg = err.response?.data?.message || err.response?.data?.error || 'Invalid credentials';
      return { success: false, error: errorMsg };
    }
  };

  /**
   * Register a new candidate or recruiter (with automatic login if account matches).
   */
  const register = async (name, email, password, role) => {
    try {
      const response = await axios.post('http://localhost:8080/api/auth/register', { name, email, password, role });
      
      // If backend returned AuthResponse (auto-logged in existing user)
      if (response.data && response.data.token) {
        const { token, id, name: resName, email: resEmail, role: resRole } = response.data;
        setToken(token);
        const userProfile = { id, name: resName, email: resEmail || email, role: resRole };
        setUser(userProfile);

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userProfile));
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        return { success: true, autoLogin: true };
      }

      return { success: true };
    } catch (err) {
      const errorMsg = err.response?.data?.error || 'Failed to complete registration';
      const alreadyExists = err.response?.data?.alreadyExists || (typeof errorMsg === 'string' && errorMsg.toLowerCase().includes('already registered'));
      return { success: false, error: errorMsg, alreadyExists };
    }
  };

  /**
   * Terminate user session and purge localStorage.
   */
  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    delete axios.defaults.headers.common['Authorization'];
  };

  const updateUser = (updatedUserFields) => {
    if (!user) return;
    const updatedUser = { ...user, ...updatedUserFields };
    setUser(updatedUser);
    localStorage.setItem('user', JSON.stringify(updatedUser));
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be consumed within an AuthProvider context wrapper');
  }
  return context;
};
