import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [hasPin, setHasPin] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkPin();
  }, []);

  const checkPin = async () => {
    try {
      const pin = await AsyncStorage.getItem('budgetmate_pin');
      setHasPin(!!pin);
    } catch (error) {
      console.error('Error checking PIN:', error);
    } finally {
      setLoading(false);
    }
  };

  const login = async (pin) => {
    try {
      const storedPin = await AsyncStorage.getItem('budgetmate_pin');
      if (pin === storedPin) {
        setIsAuthenticated(true);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error during login:', error);
      return false;
    }
  };

  const createPin = async (pin) => {
    try {
      await AsyncStorage.setItem('budgetmate_pin', pin);
      setHasPin(true);
      console.log('PIN created successfully');
    } catch (error) {
      console.error('Error creating PIN:', error);
      throw error;
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ 
      isAuthenticated, 
      hasPin, 
      loading,
      login, 
      createPin, 
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}