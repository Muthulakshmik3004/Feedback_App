import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { useRouter } from 'expo-router';

// Use production server - change to local IP for development if needed
const BASE_URL = "https://feedback.vienstereoptic.com";

// Configure axios for better error handling
axios.defaults.timeout = 20000;
axios.defaults.headers.common['Content-Type'] = 'application/json';

// Handle SSL certificate issues for React Native
// This is needed if the server certificate is not trusted by the device
axios.defaults.validateStatus = function (status) {
  return status >= 200 && status < 300; // default
};



// For React Native, we can try to disable SSL verification if needed (not recommended for production)
// Uncomment the following lines if you have SSL certificate issues:
// const https = require('https');
// axios.defaults.httpsAgent = new https.Agent({
//   rejectUnauthorized: false
// });

// Retry configuration
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000; // 1 second

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const axiosWithRetry = async (config: any, retries = MAX_RETRIES): Promise<any> => {
  try {
    console.log(`Making API request to: ${config.url}`);
    const response = await axios(config);
    console.log(`API request successful: ${config.url}`);
    return response;
  } catch (error) {
    console.log(`API request failed: ${config.url}`, error);

    if (axios.isAxiosError(error)) {
      if (error.code === 'ECONNABORTED') {
        console.log('Request timed out');
      } else if (error.code === 'ENOTFOUND') {
        console.log('DNS resolution failed - check internet connection');
      } else if (error.code === 'ECONNREFUSED') {
        console.log('Connection refused - server may be down');
      }

      if (error.response) {
        console.log(`Server responded with status: ${error.response.status}`);
        // Don't retry on server errors (4xx, 5xx)
        throw error;
      } else if (retries > 0) {
        // Network error, retry after delay
        console.log(`Network error, retrying... (${MAX_RETRIES - retries + 1}/${MAX_RETRIES})`);
        await sleep(RETRY_DELAY);
        return axiosWithRetry(config, retries - 1);
      }
    }
    throw error;
  }
};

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
  testConnection: () => Promise<boolean>;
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
      const response = await axiosWithRetry({
        method: 'post',
        url: `${BASE_URL}/api/login/`,
        data: { username, password },
        timeout: 20000
      });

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
      console.log("LOGIN ERROR:", error);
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
      const response = await axiosWithRetry({
        method: 'post',
        url: `${BASE_URL}/api/register/`,
        data: {
          username,
          password,
          contact_number: contactNumber,
          email,
        },
        timeout: 20000
      });

      const { token, user } = response.data;

      setToken(token);
      setUser(user);

      await SecureStore.setItemAsync('token', token);

      axios.defaults.headers.common['Authorization'] = `Token ${token}`;

      router.replace('/(auth)/login');

    } catch (error) {
      console.log("SIGNUP ERROR:", error);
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

  const testConnection = async (): Promise<boolean> => {
    try {
      console.log('Testing connection to server...');
      const response = await axios.get(`${BASE_URL}/api/users/`, { timeout: 10000 });
      console.log('Connection test successful');
      return true;
    } catch (error) {
      console.log('Connection test failed:', error);
      return false;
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
    <AuthContext.Provider value={{ user, token, login, signup, logout, isLoading, testConnection }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType | null => useContext(AuthContext);
