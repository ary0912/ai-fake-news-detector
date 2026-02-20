import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const authService = {
  register: (name, email, password) =>
    api.post('/auth/register', { name, email, password }),
  login: (email, password) => api.post('/auth/login', { email, password }),
  getCurrentUser: () => api.get('/auth/me'),
};

export const analysisService = {
  analyze: (text) => api.post('/analyze', { text }),
  getAnalysis: (id) => api.get(`/analyze/${id}`),
  deleteAnalysis: (id) => api.delete(`/analyze/${id}`),
};

export const historyService = {
  getHistory: (page = 1, limit = 20) =>
    api.get('/history', { params: { page, limit } }),
  submitFeedback: (analysisId, comment) =>
    api.post(`/history/${analysisId}/feedback`, { comment }),
  getFeedback: (analysisId) => api.get(`/history/${analysisId}/feedback`),
};

export default api;
