import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { triggerOnUnauthorized } from './on-unauthorized';
import { storage } from './storage';

const BASE_URL = 'https://nurain-data.onrender.com/api/v1';

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: Error | null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) prom.reject(error);
    else prom.resolve(token);
  });
  failedQueue = [];
};

api.interceptors.request.use(
  async (config: InternalAxiosRequestConfig) => {
    const token = await storage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const method = (config.method ?? 'GET').toUpperCase();
    const url = config.url ?? '';
    const fullUrl = config.baseURL ? `${config.baseURL.replace(/\/$/, '')}/${url.replace(/^\//, '')}` : url;
    console.log('[API] →', method, fullUrl, {
      params: config.params ?? undefined,
      data: config.data != null ? (typeof config.data === 'object' ? config.data : { body: config.data }) : undefined,
    });
    return config;
  },
  (error) => {
    console.log('[API] → REQUEST ERROR', error?.message ?? error);
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    const method = (response.config?.method ?? 'GET').toUpperCase();
    const url = response.config?.url ?? '';
    const status = response.status;
    const dataPreview = response.data != null ? (typeof response.data === 'object' ? JSON.stringify(response.data).slice(0, 120) + (JSON.stringify(response.data).length > 120 ? '...' : '') : String(response.data)) : '';
    console.log('[API] ←', method, url, status, dataPreview);
    return response;
  },
  async (error: AxiosError) => {
    const method = error.config?.method ?? 'GET';
    const url = error.config?.url ?? '';
    const status = error.response?.status;
    const errData = error.response?.data;
    console.log('[API] ← ERROR', method, url, status, errData != null ? (typeof errData === 'object' ? JSON.stringify(errData).slice(0, 150) : String(errData)) : error.message);
    const originalRequest = error.config as InternalAxiosRequestConfig & {
      _retry?: boolean;
    };

    if (error.response?.status === 401 && !originalRequest?._retry) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return api(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const refreshToken = await storage.getRefreshToken();
      if (!refreshToken) {
        await storage.clearAll();
        processQueue(new Error('No refresh token'), null);
        isRefreshing = false;
        triggerOnUnauthorized();
        return Promise.reject(error);
      }

      try {
        const { data } = await axios.post<{ accessToken?: string; token?: string }>(
          `${BASE_URL}/auth/refresh`,
          { refreshToken }
        );
        const newToken = data.accessToken ?? data.token;
        if (newToken) {
          await storage.setToken(newToken);
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
          }
          processQueue(null, newToken);
          return api(originalRequest);
        }
        await storage.clearAll();
        processQueue(new Error('No token in refresh response'), null);
        triggerOnUnauthorized();
        return Promise.reject(error);
      } catch (refreshError) {
        processQueue(refreshError as Error, null);
        await storage.clearAll();
        triggerOnUnauthorized();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

// API methods
export const authApi = {
  login: (email: string, password: string) =>
    api.post('/auth/login', { email, password }),
  register: (body: { email: string; password: string; name?: string; phone?: string }) =>
    api.post('/auth/register', body),
  forgotPassword: (email: string) =>
    api.post('/auth/forgot-password', { email }),
  refresh: (refreshToken: string) =>
    api.post('/auth/refresh', { refreshToken }),
};

export const walletApi = {
  getBalance: () => api.get<{ balance: number; data?: { balance: number } }>('/wallet/balance'),
  getLedger: (params?: { page?: number; limit?: number }) =>
    api.get('/wallet/ledger', { params }),
  initializePaystack: (amount: number) =>
    api.post<{ data?: { authorizationUrl: string; reference: string }; authorizationUrl?: string; reference?: string }>(
      '/payments/paystack/initialize',
      { amount }
    ),
};

export const transactionsApi = {
  list: (params?: { page?: number; limit?: number; type?: string; startDate?: string; endDate?: string }) =>
    api.get<{ data?: { transactions: Transaction[] }; transactions?: Transaction[] }>('/transactions', { params }),
};

export interface Transaction {
  id: string;
  type: string;
  amount: number;
  fee?: number;
  profit?: number;
  status: string;
  reference: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  recipient?: string;
  provider?: string;
  description?: string;
}

export const analyticsApi = {
  dashboard: () =>
    api.get<{ data?: Record<string, unknown> }>('/analytics/dashboard'),
};

export const agentsApi = {
  register: (body: Record<string, unknown>) => api.post('/agents/register', body),
  getInfo: () => api.get<{ data?: Record<string, unknown> }>('/agents/info'),
  getCommissions: (params?: { page?: number }) =>
    api.get('/agents/commissions', { params }),
};

const idempotencyKey = () => `tb_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;

export const vtuApi = {
  airtime: (data: { network: string; amount: number; phone: string }) =>
    api.post(
      '/vtu/airtime',
      {
        network: data.network.toLowerCase(),
        phoneNumber: data.phone,
        amount: data.amount,
      },
      { headers: { 'Idempotency-Key': idempotencyKey() } }
    ),
  data: (data: { network: string; planId?: string; planName?: string; phone: string; amount?: number }) =>
    api.post(
      '/vtu/data',
      {
        network: data.network.toLowerCase(),
        phoneNumber: data.phone,
        planId: data.planId ?? '',
        planName: data.planName ?? data.planId ?? '',
        amount: data.amount ?? 0,
      },
      { headers: { 'Idempotency-Key': idempotencyKey() } }
    ),
  electricity: (data: { disco: string; meterNumber: string; meterType: string; amount: number }) =>
    api.post(
      '/vtu/electricity',
      {
        network: data.disco.toLowerCase(),
        meterNumber: data.meterNumber,
        meterType: data.meterType,
        amount: data.amount,
      },
      { headers: { 'Idempotency-Key': idempotencyKey() } }
    ),
  cable: (data: { provider: string; packageId?: string; planName?: string; smartcard: string; amount?: number }) =>
    api.post(
      '/vtu/cable',
      {
        network: data.provider.toLowerCase(),
        decoderNumber: data.smartcard,
        planId: data.packageId ?? '',
        planName: data.planName ?? data.packageId ?? '',
        amount: data.amount ?? 0,
      },
      { headers: { 'Idempotency-Key': idempotencyKey() } }
    ),
  exam: (data: { examType: string; quantity: number; amount: number }) =>
    api.post('/vtu/exam', data, {
      headers: { 'Idempotency-Key': idempotencyKey() },
    }),
  bulkSms: (data: { sender: string; message: string; recipients: string[]; amount?: number }) =>
    api.post(
      '/vtu/bulk-sms',
      {
        phoneNumbers: data.recipients,
        message: data.message,
        senderId: data.sender || 'TopupBase',
        amount: data.amount ?? 50,
      },
      { headers: { 'Idempotency-Key': idempotencyKey() } }
    ),
};
