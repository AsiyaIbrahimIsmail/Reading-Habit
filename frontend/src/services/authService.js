import api from './api';

const authService = {
  register: async (userData) => {
    return api.post('/auth/register', userData);
  },
  login: async (email, password) => {
    return api.post('/auth/login', { email, password });
  },
  getMe: async () => {
    return api.get('/auth/me');
  },
  logout: async () => {
    return api.post('/auth/logout');
  }
};

export default authService;