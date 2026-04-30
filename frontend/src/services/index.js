import api from './api';
import authService from './authService';

export { authService };

export const bookService = {
  getAll: (params = {}) => api.get('/books', { params }),
  getById: (id) => api.get(`/books/${id}`),
  create: (data) => api.post('/books', data),
  update: (id, data) => api.put(`/books/${id}`, data),
  delete: (id) => api.delete(`/books/${id}`),
  updateProgress: (id, currentPage) => api.patch(`/books/${id}/progress`, { currentPage }),
  getStats: () => api.get('/books/stats'),
  uploadPdf: (id, formData) => api.post(`/books/${id}/pdf`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  uploadCover: (id, formData) => api.post(`/books/${id}/cover`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
};

export const noteService = {
  getAll: (params = {}) => api.get('/notes', { params }),
  getById: (id) => api.get(`/notes/${id}`),
  getByBook: (bookId) => api.get(`/notes/book/${bookId}`),
  create: (data) => api.post('/notes', data),
  update: (id, data) => api.put(`/notes/${id}`, data),
  delete: (id) => api.delete(`/notes/${id}`),
  toggleFavorite: (id) => api.patch(`/notes/${id}/favorite`)
};

export const sessionService = {
  getAll: (params = {}) => api.get('/sessions', { params }),
  getById: (id) => api.get(`/sessions/${id}`),
  create: (data) => api.post('/sessions', data),
  update: (id, data) => api.put(`/sessions/${id}`, data),
  delete: (id) => api.delete(`/sessions/${id}`),
  getStats: () => api.get('/sessions/stats')
};

export const userService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  changePassword: (data) => api.put('/users/password', data)
};

export default {
  bookService,
  noteService,
  sessionService,
  userService,
  authService
};
