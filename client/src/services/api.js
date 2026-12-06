import axios from 'axios';
import { handleDemoRequest } from '../data/demoBackend';

// Base Axios instance. In development with Vite proxy, requests to /api route to http://localhost:5000.
// In production, VITE_API_BASE_URL can point to a deployed backend (e.g. Render / Railway).
const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '',
});

// Interceptor to attach Authorization Bearer token to all outgoing requests
API.interceptors.request.use(
  (config) => {
    const userInfo = localStorage.getItem('userInfo');
    if (userInfo) {
      const parsed = JSON.parse(userInfo);
      if (parsed.token) {
        config.headers.Authorization = `Bearer ${parsed.token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Fallback to localStorage-backed demo mode ONLY when no backend API is hosted (non-JSON 404 or network error)
API.interceptors.response.use(
  (response) => response,
  async (error) => {
    const contentType = String(error.response?.headers?.['content-type'] || '');
    const noBackendHosted =
      !import.meta.env.VITE_API_BASE_URL &&
      (!error.response || (error.response.status === 404 && !contentType.includes('application/json')));

    if (noBackendHosted && error.config?.url?.includes('/api/')) {
      return handleDemoRequest(error.config);
    }

    return Promise.reject(error);
  }
);

export default API;
