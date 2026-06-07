import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi, usersApi } from '../api/users';

interface User {
  userId: number;
  email: string;
  name: string | null;
  bio: string | null;
  profilePicture: string | null;
  createdAt: string;
  updatedAt: string;
}

interface AuthContextType {
  isLoggedIn: boolean;
  isAdmin: boolean;
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => void;
  updateProfile: (updates: { name?: string; email?: string; bio?: string }) => Promise<void>;
  uploadProfilePicture: (file: File) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Check for existing token on mount
  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('auth_token');
      if (storedToken) {
        try {
          const userData = await authApi.getMe(storedToken);
          setUser(userData);
          setIsLoggedIn(true);
          setIsAdmin(userData.email.endsWith('@github.com'));
        } catch {
          // Token is invalid, clear it
          localStorage.removeItem('auth_token');
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await authApi.login(email, password);
      localStorage.setItem('auth_token', response.token);
      setUser(response.user);
      setIsLoggedIn(true);
      setIsAdmin(email.endsWith('@github.com'));
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(error.message || 'Login failed. Please try again.');
      }
      throw new Error('Login failed. Please try again.');
    }
  };

  const register = async (email: string, password: string, name: string) => {
    try {
      const response = await authApi.register(email, password, name);
      localStorage.setItem('auth_token', response.token);
      setUser(response.user);
      setIsLoggedIn(true);
      setIsAdmin(email.endsWith('@github.com'));
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(error.message || 'Registration failed. Please try again.');
      }
      throw new Error('Registration failed. Please try again.');
    }
  };

  const logout = () => {
    localStorage.removeItem('auth_token');
    setUser(null);
    setIsLoggedIn(false);
    setIsAdmin(false);
  };

  const updateProfile = async (updates: { name?: string; email?: string; bio?: string }) => {
    const token = localStorage.getItem('auth_token');
    if (!token) throw new Error('Not authenticated');

    try {
      const updatedUser = await usersApi.updateProfile(token, updates);
      setUser(updatedUser);
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(error.message || 'Failed to update profile.');
      }
      throw new Error('Failed to update profile.');
    }
  };

  const uploadProfilePicture = async (file: File) => {
    const token = localStorage.getItem('auth_token');
    if (!token) throw new Error('Not authenticated');

    try {
      const updatedUser = await usersApi.uploadProfilePicture(token, file);
      setUser(updatedUser);
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(error.message || 'Failed to upload profile picture.');
      }
      throw new Error('Failed to upload profile picture.');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        isAdmin,
        user,
        loading,
        login,
        register,
        logout,
        updateProfile,
        uploadProfilePicture,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
