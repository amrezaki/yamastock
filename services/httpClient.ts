import axios, { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { DEFAULT_HEADERS, getApiUrl } from '../config/api';
import authService from './authService';

// Create axios instance with default configuration
const httpClient: AxiosInstance = axios.create({
  baseURL: getApiUrl(''),
  headers: DEFAULT_HEADERS,
  timeout: 10000, // 10 seconds timeout
});

// Request interceptor to add auth token
httpClient.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    try {
      const token = await authService.getToken();
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error adding auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
httpClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Handle 401 Unauthorized errors
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Try to refresh token (if implemented)
        const newToken = await authService.refreshToken();
        if (newToken) {
          // Retry the original request with new token
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return httpClient(originalRequest);
        } else {
          // Token refresh failed, redirect to login
          await authService.logout();
          // You can add navigation logic here if needed
          throw new Error('Authentication expired. Please login again.');
        }
      } catch (refreshError) {
        // Token refresh failed, redirect to login
        await authService.logout();
        throw new Error('Authentication expired. Please login again.');
      }
    }

    // Handle other common errors
    if (error.response?.status === 403) {
      throw new Error('Access denied. You do not have permission to perform this action.');
    }

    if (error.response?.status === 404) {
      throw new Error('Resource not found.');
    }

    if (error.response?.status >= 500) {
      throw new Error('Server error. Please try again later.');
    }

    // Handle network errors
    if (error.code === 'ECONNABORTED') {
      throw new Error('Request timeout. Please check your connection and try again.');
    }

    if (!error.response) {
      throw new Error('Network error. Please check your connection and try again.');
    }

    // Return the original error if no specific handling
    return Promise.reject(error);
  }
);

export default httpClient;
