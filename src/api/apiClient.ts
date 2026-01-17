import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

console.log('API Client initialized with base URL:', API_BASE_URL);

// Create axios instance
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // Increased timeout for authentication
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
apiClient.interceptors.request.use(
  (config) => {
    // Add auth token if available (check both possible token keys)
    const staffToken = localStorage.getItem('staffToken');
    const authToken = localStorage.getItem('authToken');
    const token = staffToken || authToken;
    
    if (token) {
      try {
        const parsedToken = typeof token === 'string' ? JSON.parse(token) : token;
        const accessToken = parsedToken.accessToken || parsedToken;
        config.headers.Authorization = `Bearer ${accessToken}`;
      } catch (error) {
        console.warn('Invalid token format in localStorage');
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    return response;
  },
  (error) => {
    // Handle common errors
    if (error.response?.status === 401) {
      // Unauthorized - clear all tokens and redirect to login
      localStorage.removeItem('authToken');
      localStorage.removeItem('staffToken');
      localStorage.removeItem('staffInfo');
      localStorage.removeItem('userStore');
      window.location.href = '/auth/login';
    }
    return Promise.reject(error);
  }
);

// API Client class for better organization
class APIClient {
  private client: AxiosInstance;

  constructor(client: AxiosInstance) {
    this.client = client;
  }

  async get<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.get<T>(url, config);
    return response.data;
  }

  async post<T = unknown>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.post<T>(url, data, config);
    return response.data;
  }

  async put<T = unknown>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.put<T>(url, data, config);
    return response.data;
  }

  async delete<T = unknown>(url: string, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.delete<T>(url, config);
    return response.data;
  }

  async patch<T = unknown>(url: string, data?: any, config?: AxiosRequestConfig): Promise<T> {
    const response = await this.client.patch<T>(url, data, config);
    return response.data;
  }

  async request<T = unknown>(config: AxiosRequestConfig): Promise<T> {
    const response = await this.client.request<T>(config);
    return response.data;
  }
}

// Create API client instance
const apiClientInstance = new APIClient(apiClient);

// Export both named and default exports for compatibility
export { apiClient, apiClientInstance };
export default apiClientInstance;