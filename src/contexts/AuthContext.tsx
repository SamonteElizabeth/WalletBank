import { createContext, useContext, useState, ReactNode } from 'react';

interface AuthContextType {
  isAuthenticated: boolean;
  hasPin: boolean;
  login: (pin: string) => boolean;
  createPin: (pin: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [storedPin, setStoredPin] = useState<string | null>(
    localStorage.getItem('budgetmate_pin')
  );
  
  const hasPin = storedPin !== null;

  const login = (pin: string): boolean => {
    if (pin === storedPin) {
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const createPin = (pin: string) => {
    try {
      localStorage.setItem('budgetmate_pin', pin);
      setStoredPin(pin);
      console.log('PIN created and saved successfully');
    } catch (error) {
      console.error('Error saving PIN:', error);
      alert('Failed to save PIN. Please try again.');
    }
  };
  const logout = () => {
    setIsAuthenticated(false);
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, hasPin, login, createPin, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}