import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react';
import { mockEntra } from '../../services/mockEntra';
import { authStorage } from '../../services/authStorage';
import { AuthUser } from './types';

interface AuthContextType {
  user: AuthUser | null;
  login: (username: string, password: string) => Promise<AuthUser>;
  logout: () => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isInitializing: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const token = authStorage.getAccessToken();
    const storedUser = authStorage.getUser();

    if (token && storedUser) {
      setUser(storedUser);
    } else {
      authStorage.clearSession();
    }

    setIsInitializing(false);
  }, []);

  const login = async (
    username: string,
    password: string
  ): Promise<AuthUser> => {
    const session = await mockEntra.signIn(username, password);
    authStorage.saveSession(session);
    setUser(session.user);
    return session.user;
  };

  const logout = () => {
    authStorage.clearSession();
    setUser(null);
  };

  const value: AuthContextType = {
    user,
    login,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin',
    isInitializing,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
};
