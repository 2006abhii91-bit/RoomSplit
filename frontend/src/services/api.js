import axios from 'axios';
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api', timeout: 15000 });
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
api.interceptors.response.use((r) => r.data, (error) => {
  if (error.response?.status === 401 && localStorage.getItem('token')) window.dispatchEvent(new Event('expired'));
  const data = error.response?.data;
  return Promise.reject(new Error(data?.errors?.map((e) => `${e.field}: ${e.message}`).join(', ') || data?.message || 'Cannot reach the server'));
});
export default api;
