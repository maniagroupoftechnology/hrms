// context/AuthContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize axios with base URL - FIXED to localhost
  const api = axios.create({
    baseURL: 'http://localhost:5000', // Changed to localhost
    headers: {
      'Content-Type': 'application/json',
    },
  });

  // Check if user is already logged in
  useEffect(() => {
    const checkLoggedIn = async () => {
      try {
        const token = localStorage.getItem('employee_token');
        const savedUser = localStorage.getItem('employee_user');
        
        if (token && savedUser) {
          setUser(JSON.parse(savedUser));
        }
      } catch (err) {
        console.error('Error checking login status:', err);
        localStorage.removeItem('employee_token');
        localStorage.removeItem('employee_user');
      } finally {
        setLoading(false);
      }
    };

    checkLoggedIn();
  }, []);

  // Employee login by emp_id function
  const loginByEmpId = async (emp_id) => {
    try {
      setError(null);
      setLoading(true);

      console.log('📞 Calling login API for:', emp_id);
      console.log('API URL:', 'http://localhost:5000/api/employee/login-by-emp-id');

      // Call employee login by emp_id API endpoint
      const response = await api.post('/api/employee/login-by-emp-id', {
        emp_id
      });

      console.log('✅ Login response:', response.data);

      if (response.data.status) {
        const { token, employee } = response.data;
        
        // Store token and user info
        localStorage.setItem('employee_token', token);
        localStorage.setItem('employee_user', JSON.stringify(employee));
        
        setUser(employee);
        return { success: true, data: response.data };
      } else {
        setError(response.data.message || 'Login failed');
        return { success: false, message: response.data.message };
      }
    } catch (err) {
      console.error('❌ Login error:', err);
      console.error('Error response:', err.response);
      
      const errorMessage = err.response?.data?.message || err.message || 'Login failed. Please try again.';
      setError(errorMessage);
      return { success: false, message: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem('employee_token');
    localStorage.removeItem('employee_user');
    setUser(null);
    setError(null);
  };

  // Update user profile
  const updateUser = (updatedData) => {
    const updatedUser = { ...user, ...updatedData };
    setUser(updatedUser);
    localStorage.setItem('employee_user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    loading,
    error,
    loginByEmpId,
    logout,
    updateUser,
    isAuthenticated: !!user,
    api
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;