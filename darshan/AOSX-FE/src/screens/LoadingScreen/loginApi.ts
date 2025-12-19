import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { getApiBaseUrl } from "../../config/api";

const api = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Log API configuration on startup
// Add request interceptor for debugging
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for debugging
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
    } else if (error.request) {
    } else {
    }
    return Promise.reject(error);
  }
);

// Token storage keys
const TOKEN_KEY = "@aosx_auth_token";
const USER_KEY = "@aosx_user_data";

// Types
export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  name: string;
}

export interface GoogleAuthData {
  email: string;
  name: string;
  googleId: string;
  profilePicture?: string;
}

export interface AuthResponse {
  success: boolean;
  token: string;
  user: {
    id: string;
    email: string;
    name: string;
    profilePicture?: string;
    signupWithGoogle: boolean;
  };
}

// Token management
export const saveToken = async (token: string): Promise<void> => {
  try {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  } catch (error) {
    throw error;
  }
};

export const getToken = async (): Promise<string | null> => {
  try {
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch (error) {
    return null;
  }
};

export const removeToken = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem(USER_KEY);
  } catch (error) {}
};

export const saveUserData = async (user: any): Promise<void> => {
  try {
    await AsyncStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch (error) {}
};

export const getUserData = async (): Promise<any | null> => {
  try {
    const userData = await AsyncStorage.getItem(USER_KEY);
    return userData ? JSON.parse(userData) : null;
  } catch (error) {
    return null;
  }
};

// API calls
export const loginWithEmail = async (
  credentials: LoginCredentials
): Promise<AuthResponse> => {
  try {
    const response = await api.post("/auth/login", credentials);

    if (response.data.success) {
      await saveToken(response.data.token);
      await saveUserData(response.data.user);
    }

    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message ||
        "Login failed. Please check your network connection."
    );
  }
};

export const registerWithEmail = async (
  credentials: RegisterCredentials
): Promise<AuthResponse> => {
  try {
    const response = await api.post("/auth/register", credentials);

    if (response.data.success) {
      await saveToken(response.data.token);
      await saveUserData(response.data.user);
    }

    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message ||
        "Registration failed. Please check your network connection."
    );
  }
};

export const loginWithGoogle = async (
  googleData: GoogleAuthData
): Promise<AuthResponse> => {
  try {
    const response = await api.post("/auth/google", googleData);

    if (response.data.success) {
      await saveToken(response.data.token);
      await saveUserData(response.data.user);
    }

    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message ||
        "Google login failed. Please check your network connection."
    );
  }
};

export const verifyToken = async (): Promise<boolean> => {
  try {
    const token = await getToken();
    if (!token) return false;

    const response = await api.get("/auth/verify", {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 10000, // 10 second timeout
    });

    return response.data.success;
  } catch (error: any) {
    console.log('verifyToken error:', error.message);
    
    // If it's a network error, assume token is still valid (offline mode)
    if (error.code === 'NETWORK_ERROR' || 
        error.message?.includes('Network Error') ||
        error.message?.includes('timeout') ||
        error.code === 'ECONNABORTED') {
      console.log('verifyToken: Network error, assuming token is valid for offline use');
      return true; // Keep user logged in during network issues
    }
    
    // Only return false for actual authentication errors (401, 403)
    if (error.response?.status === 401 || error.response?.status === 403) {
      console.log('verifyToken: Authentication error, token is invalid');
      return false;
    }
    
    // For other errors, assume token is still valid
    console.log('verifyToken: Unknown error, assuming token is valid');
    return true;
  }
};

export const logout = async (): Promise<void> => {
  await removeToken();
};

// Wallet connection
export const connectWallet = async (walletId: string): Promise<any> => {
  try {
    console.log(' [API] connectWallet called with walletId:', walletId);
    const token = await getToken();
    console.log(' [API] Token retrieved:', token ? 'Yes' : 'No');
    
    if (!token) {
      console.error(' [API] No authentication token found');
      throw new Error('No authentication token found');
    }

    console.log(' [API] Calling backend API...');
    const response = await api.post(
      '/auth/wallet/connect',
      { walletId },
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    console.log(' [API] Backend response:', response.data);

    if (response.data.success) {
      await saveUserData(response.data.user);
      console.log(' [API] User data saved locally');
    }

    return response.data;
  } catch (error: any) {
    console.error(' [API] connectWallet error:', error.response?.data || error.message);
    if (error.response?.status === 400 && error.response?.data?.message?.includes('already connected')) {
      throw new Error('This wallet is already connected to another account');
    }
    throw new Error(
      error.response?.data?.message ||
        'Failed to connect wallet. Please try again.'
    );
  }
};

export const disconnectWallet = async (): Promise<any> => {
  try {
    const token = await getToken();
    if (!token) {
      throw new Error('No authentication token found');
    }

    const response = await api.post(
      '/auth/wallet/disconnect',
      {},
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    );

    if (response.data.success) {
      await saveUserData(response.data.user);
    }

    return response.data;
  } catch (error: any) {
    throw new Error(
      error.response?.data?.message ||
        'Failed to disconnect wallet. Please try again.'
    );
  }
};

