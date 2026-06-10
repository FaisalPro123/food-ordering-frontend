import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
export const BASE_URL = process.env.REACT_APP_BASE_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' }
});

// Inject token ke setiap request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle 401 unauthorized global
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

// ─── Auth API ──
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login:    (data) => api.post('/auth/login', data),
  getProfile: ()  => api.get('/auth/profile')
};

// ─── Category API ────────
export const categoryAPI = {
  getAll:  ()          => api.get('/categories'),
  getById: (id)        => api.get(`/categories/${id}`),
  create:  (data)      => api.post('/categories', data),
  update:  (id, data)  => api.put(`/categories/${id}`, data),
  delete:  (id)        => api.delete(`/categories/${id}`)
};

// ─── Food API ──
export const foodAPI = {
  getAll:  ()           => api.get('/foods'),
  getById: (id)         => api.get(`/foods/${id}`),
  create:  (formData)   => api.post('/foods', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update:  (id, formData) => api.put(`/foods/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete:  (id)         => api.delete(`/foods/${id}`)
};

// ─── Order API ─────────────
export const orderAPI = {
  getAll:       ()           => api.get('/orders'),
  getById:      (id)         => api.get(`/orders/${id}`),
  create:       (data)       => api.post('/orders', data),
  updateStatus: (id, status) => api.put(`/orders/${id}/status`, { status }),
  delete:       (id)         => api.delete(`/orders/${id}`)
};

// ─── Export API ─────
// Mengembalikan response blob agar bisa diunduh
export const exportAPI = {
  ordersExcel: () => api.get('/export/orders/excel', { responseType: 'blob' }),
  ordersPDF:   () => api.get('/export/orders/pdf',   { responseType: 'blob' }),
  foodsExcel:  () => api.get('/export/foods/excel',  { responseType: 'blob' }),

  // URL strings untuk fetch manual (dipakai ExportData.js)
  ordersExcelUrl: () => `${API_URL}/export/orders/excel`,
  ordersPDFUrl:   () => `${API_URL}/export/orders/pdf`,
  foodsExcelUrl:  () => `${API_URL}/export/foods/excel`,

  // Per-order invoice PDF (untuk halaman Orders)
  orderInvoicePDF: (orderId) => api.get(`/export/orders/${orderId}/pdf`, { responseType: 'blob' })
};

export default api;
