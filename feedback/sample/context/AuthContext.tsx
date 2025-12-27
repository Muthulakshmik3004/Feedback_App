import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { useRouter } from 'expo-router';

interface AuthContextType {
  user: any;
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  signup: (
    username: string,
    password: string,
    contactNumber: string,
    email: string
  ) => Promise<void>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [token, setToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    const loadToken = async () => {
      const storedToken = await SecureStore.getItemAsync('token');
      if (storedToken) {
        setToken(storedToken);
        axios.defaults.headers.common['Authorization'] = `Token ${storedToken}`;
      }
      setIsLoading(false);
    };
    loadToken();
  }, []);

  const login = async (username: string, password: string) => {
    try {
      const response = await axios.post(
        'http://192.168.1.183:8000/api/login/',
        { username, password },
        { timeout: 20000 }
      );

      const { token, user } = response.data;

      setToken(token);
      setUser(user);

      await SecureStore.setItemAsync('token', token);

      axios.defaults.headers.common['Authorization'] = `Token ${token}`;

      if (user.is_admin) {
        router.replace('/(tabs)/explore');
      } else {
        router.replace('/(tabs)/feedbackform');
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response) {
          const msg = Object.values(error.response.data).flat().join('\n');
          throw new Error(msg || 'Invalid credentials');
        }
        throw new Error('Network error. Check your internet connection.');
      }
      throw new Error('Unknown login error');
    }
  };

  const signup = async (
    username: string,
    password: string,
    contactNumber: string,
    email: string
  ) => {
    try {
      await axios.post(
        'http://192.168.1.183:8000/api/register/',
        {
          username,
          password,
          contact_number: contactNumber,
          email,
        },
        { timeout: 20000 }
      );

      router.replace('/(auth)/login');

    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response) {
          const msg = Object.values(error.response.data).flat().join('\n');
          throw new Error(msg || 'Could not create account');
        }
        throw new Error('Network error. Check your connection.');
      }
      throw new Error('Unknown signup error');
    }
  };

  const logout = async () => {
    setToken(null);
    setUser(null);
    await SecureStore.deleteItemAsync('token');
    delete axios.defaults.headers.common['Authorization'];
    router.replace('/(auth)/login');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, signup, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType | null => useContext(AuthContext);
