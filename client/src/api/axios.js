import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

// Prati request ki token automatic ga add chestundi
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Backend error ni readable message ga marchi istundi
export const getError = (err) =>
  err.response?.data?.errors?.map((e) => e.message).join(', ') ||
  err.response?.data?.message ||
  'Something went wrong. Is the server running?';

export default api;
