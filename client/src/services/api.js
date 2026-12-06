import axios from 'axios';

// Base Axios instance. In development with Vite proxy, requests to /api route to http://localhost:5000.
// In production, VITE_API_BASE_URL can point to your deployed backend (e.g. Render / Railway).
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

export default API;
