import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

const api = axios.create({ baseURL: API });

api.interceptors.request.use((config) => {
  try {
    const stored = localStorage.getItem('easycv_user');
    if (stored) {
      const u = JSON.parse(stored);
      if (u?.token) config.headers.Authorization = `Bearer ${u.token}`;
    }
  } catch (_) {}
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (err) => {
    if (err?.response?.status === 401) {
      // token expired or invalid
      localStorage.removeItem('easycv_user');
    }
    return Promise.reject(err);
  }
);

// Auth
export const apiRegister = (data) => api.post('/auth/register', data).then(r => r.data);
export const apiLogin = (data) => api.post('/auth/login', data).then(r => r.data);
export const apiGoogle = (session_id) => api.post('/auth/google', { session_id }).then(r => r.data);
export const apiMe = () => api.get('/auth/me').then(r => r.data);

// CVs
export const apiListCVs = () => api.get('/cvs').then(r => r.data);
export const apiGetCV = (id) => api.get(`/cvs/${id}`).then(r => r.data);
export const apiCreateCV = (cv) => api.post('/cvs', cv).then(r => r.data);
export const apiUpdateCV = (id, cv) => api.put(`/cvs/${id}`, cv).then(r => r.data);
export const apiDeleteCV = (id) => api.delete(`/cvs/${id}`).then(r => r.data);

export const apiDownloadPDF = async (id) => {
  const res = await api.post(`/cvs/${id}/pdf`, {}, { responseType: 'blob' });
  return res.data;
};

// AI
export const apiAIProfile = (data) => api.post('/ai/profile', data).then(r => r.data);
export const apiAIExperience = (data) => api.post('/ai/experience', data).then(r => r.data);
export const apiAICorrect = (data) => api.post('/ai/correct', data).then(r => r.data);
export const apiAIATS = (cv) => api.post('/ai/ats', { cv }).then(r => r.data);
export const apiAITranslate = (cv, targetLanguage) => api.post('/ai/translate', { cv, targetLanguage }).then(r => r.data);
export const apiAIJobMatch = (cv, jobDescription) => api.post('/ai/jobmatch', { cv, jobDescription }).then(r => r.data);
export const apiAIAssistant = (session_id, message, cv_context) => api.post('/ai/assistant', { session_id, message, cv_context }).then(r => r.data);

// PDF import
export const apiImportPDF = async (file, language = 'Français') => {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('language', language);
  const res = await api.post('/cvs/import-pdf', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
  return res.data;
};

export default api;
