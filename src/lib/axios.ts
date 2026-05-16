// src/lib/axios.ts
import axios from 'axios';
import { signOut } from 'next-auth/react';

const MAX_RETRIES = 2;
const RETRY_DELAY_MS = 1000;

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000, // 60s for Gemini AI requests
});

// Removido request interceptor que causaba llamadas asíncronas a /api/auth/session en cada API call.
// La inyección del token ahora se maneja síncronamente vía el componente <AxiosInterceptor /> en providers.tsx.

// Response interceptor — handle 401 globally + retry 5xx
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;

    // Auto-retry on 5xx server errors (transient failures)
    if (error.response?.status >= 500 && config && !config.__retryCount) {
      config.__retryCount = 0;
    }
    if (
      error.response?.status >= 500 &&
      config &&
      config.__retryCount < MAX_RETRIES
    ) {
      config.__retryCount += 1;
      const delay = RETRY_DELAY_MS * Math.pow(2, config.__retryCount - 1);
      await new Promise((resolve) => setTimeout(resolve, delay));
      return apiClient(config);
    }

    // Auto sign-out on 401
    if (error.response?.status === 401 && typeof window !== 'undefined') {
      await signOut({ callbackUrl: '/login' });
    }

    return Promise.reject(error);
  },
);

export default apiClient;

