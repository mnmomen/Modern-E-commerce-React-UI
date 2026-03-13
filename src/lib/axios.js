import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Do NOT force window.location redirect here - it causes hard page reloads.
    // AuthContext handles 401 by calling logout() which clears state via React.
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('customer');
    }
    return Promise.reject(error);
  }
);

export default api;
