import axios from 'axios';

const API = axios.create({
  baseURL: 'https://localhost:5000/api',
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) req.headers.Authorization = `Bearer ${token}`;
  return req;
});

export const register = (data) => API.post('/auth/register', data);
export const login = (data) => API.post('/auth/login', data);
export const loginWith2FA = (data) => API.post('/auth/login/2fa', data);
export const getProfile = () => API.get('/auth/profile');
export const setup2FA = () => API.post('/auth/2fa/setup');
export const verify2FA = (data) => API.post('/auth/2fa/verify', data);

export const uploadDocument = (data) => API.post('/documents/upload', data);
export const getDocuments = () => API.get('/documents');
export const downloadDocument = (id) => API.get(`/documents/download/${id}`, { responseType: 'blob' });
export const deleteDocument = (id) => API.delete(`/documents/${id}`);
export const verifyDocument = (id) => API.get(`/documents/verify/${id}`);

export const getAllUsers = () => API.get('/admin/users');
export const changeUserRole = (id, role) => API.put(`/admin/users/${id}/role`, { role });
export const toggleUserStatus = (id) => API.put(`/admin/users/${id}/toggle`);
export const deleteUser = (id) => API.delete(`/admin/users/${id}`);
export const getAllDocuments = () => API.get('/admin/documents');