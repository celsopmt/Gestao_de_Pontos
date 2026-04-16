import axios from 'axios';
import type { WorkDay, Holiday, DashboardData, ReportData } from '@/types';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001',
  timeout: 10000,
});

// Interceptor to attach JWT token to every request
api.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('@GestaoPonto:token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// ---- WorkDays ----
export const workdaysApi = {
  getByMonth: async (month: number, year: number): Promise<WorkDay[]> => {
    const { data } = await api.get('/api/workdays', { params: { month, year } });
    return data;
  },

  create: async (payload: Omit<WorkDay, 'id' | 'createdAt' | 'updatedAt' | 'totalHours'>): Promise<WorkDay> => {
    const { data } = await api.post('/api/workdays', payload);
    return data;
  },

  update: async (id: string, payload: Partial<WorkDay>): Promise<WorkDay> => {
    const { data } = await api.put(`/api/workdays/${id}`, payload);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/workdays/${id}`);
  },
};

// ---- Holidays ----
export const holidaysApi = {
  getByYear: async (year: number): Promise<Holiday[]> => {
    const { data } = await api.get(`/api/holidays/${year}`);
    return data;
  },

  createManual: async (payload: {
    date: string;
    name: string;
    scope: string;
    description?: string;
  }): Promise<Holiday> => {
    const { data } = await api.post('/api/holidays', payload);
    return data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/api/holidays/${id}`);
  },

  syncByYear: async (year: number): Promise<{ message: string; holidays: Holiday[] }> => {
    const { data } = await api.post(`/api/holidays/sync/${year}`);
    return data;
  },
};

// ---- Dashboard ----
export const dashboardApi = {
  get: async (): Promise<DashboardData> => {
    const { data } = await api.get('/api/dashboard');
    return data;
  },

  updateBankHours: async (payload: { balance?: number; maxDays?: number }): Promise<{ balance: number; maxDays: number }> => {
    const { data } = await api.put('/api/dashboard/bank-hours', payload);
    return data;
  },
};

// ---- Reports ----
export const reportsApi = {
  get: async (year?: number): Promise<ReportData> => {
    const { data } = await api.get('/api/reports', { params: { year } });
    return data;
  },
};

// ---- Backup ----
export const backupApi = {
  download: async (): Promise<void> => {
    const response = await api.get('/api/backup/backup', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `backup_gestao_pontos_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  },

  restore: async (file: File): Promise<void> => {
    const text = await file.text();
    const data = JSON.parse(text);
    await api.post('/api/backup/restore', { data });
  },
};

export default api;
