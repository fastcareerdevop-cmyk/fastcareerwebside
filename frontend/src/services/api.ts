import axios from 'axios';
import { API_BASE_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token if it exists
api.interceptors.request.use(
  (config) => {
    let token: string | null = localStorage.getItem('token');
    if (!token || token === 'undefined' || token === 'null') {
      const userString = localStorage.getItem('user');
      if (userString) {
        try {
          const user = JSON.parse(userString);
          if (user && user.token && user.token !== 'undefined' && user.token !== 'null') {
            token = user.token;
            localStorage.setItem('token', user.token);
          }
        } catch (error) {
          console.error('Error parsing user from local storage:', error);
        }
      }
    }
    if (token && token !== 'undefined' && token !== 'null') {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to clear invalid/expired token on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error.config?.method === 'post' && error.config?.url === '/users/login';
    if (error.response?.status === 401 && !isLoginRequest) {
      console.warn('Received 401 Unauthorized. Clearing stale authentication tokens.');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (typeof window !== 'undefined') {
        const path = window.location.pathname;
        if ((path.includes('/admin') || path.includes('/employer') || path.includes('/candidate')) && !path.includes('/login')) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
