import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_BASE_URL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('smartface_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('smartface_token');
      localStorage.removeItem('smartface_user');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ---- Auth ----
export const registerUser = (data) => api.post('/auth/register', data).then((r) => r.data);
export const loginUser = (data) => api.post('/auth/login', data).then((r) => r.data);
export const fetchMe = () => api.get('/auth/me').then((r) => r.data);
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email }).then((r) => r.data);
export const resetPassword = (token, password) =>
  api.put(`/auth/reset-password/${token}`, { password }).then((r) => r.data);

// ---- Users ----
export const fetchUsers = (params) => api.get('/users', { params }).then((r) => r.data);
export const fetchUser = (id) => api.get(`/users/${id}`).then((r) => r.data);
export const createUserApi = (data) => api.post('/users', data).then((r) => r.data);
export const updateUserApi = (id, formData) =>
  api.put(`/users/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data);
export const deleteUserApi = (id) => api.delete(`/users/${id}`).then((r) => r.data);
export const changePasswordApi = (id, data) => api.put(`/users/${id}/password`, data).then((r) => r.data);
export const registerFaceDescriptorApi = (id, descriptor) =>
  api.put(`/users/${id}/face-descriptor`, { descriptor }).then((r) => r.data);
export const fetchFaceData = (params) => api.get('/users/face-data', { params }).then((r) => r.data);

// ---- Attendance ----
export const fetchAttendance = (params) => api.get('/attendance', { params }).then((r) => r.data);
export const fetchAttendanceStats = () => api.get('/attendance/stats').then((r) => r.data);
export const fetchAttendanceReport = (params) => api.get('/attendance/report', { params }).then((r) => r.data);
export const markAttendanceByFace = (data) => api.post('/attendance/mark-face', data).then((r) => r.data);
export const markAttendanceManual = (data) => api.post('/attendance', data).then((r) => r.data);

export default api;
