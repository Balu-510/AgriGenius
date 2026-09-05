import axios from 'axios';

// Single Axios instance used by the whole app. Base URL is empty because
// the Vite dev-server proxy (see vite.config.js) forwards /api/* to the
// backend; in production the same relative path works since Express
// serves the React build directly.
const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: automatically attaches the JWT (read from
// localStorage) to every outgoing request, so individual components
// never have to think about auth headers.
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('agriGeniusUser');
  if (stored) {
    const { token } = JSON.parse(stored);
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: if the token is invalid/expired, the backend
// returns 401 - we clear local storage and bounce the user to /login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('agriGeniusUser');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;
