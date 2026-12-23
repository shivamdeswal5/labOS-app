import axios, { type AxiosError, type AxiosRequestConfig, type AxiosResponse } from 'axios';
import { StatusCodes } from 'http-status-codes';
import { supabaseBrowser } from './supabase-browser';

/** The error body every backend error returns (AllExceptionsFilter). */
export interface ApiErrorResponse {
  statusCode: number;
  message: string | string[];
  error?: string;
  details?: unknown;
  path?: string;
  timestamp?: string;
}

/** Every failed request rejects with this, so screens can show `error.message` and branch on `statusCode`. */
export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly errorData: ApiErrorResponse,
  ) {
    const message = Array.isArray(errorData?.message)
      ? errorData.message.join('; ')
      : errorData?.message || 'API request failed';
    super(message);
    this.name = 'ApiError';
  }
}

// Local default is the backend's dev port (labOS-service PORT=8080), never this app's own port.
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api/v1';
const NO_LAB_MESSAGE = 'No laboratory associated with this account';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

apiClient.interceptors.request.use(async (config) => {
  // Without a session the request goes unauthenticated and the backend answers 401, which reaches the screen.
  const { data } = await supabaseBrowser.auth.getSession();
  const token = data.session?.access_token;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    if (error.response) {
      const { status, data } = error.response;
      if (status === StatusCodes.FORBIDDEN && typeof data?.message === 'string' && data.message.includes(NO_LAB_MESSAGE)) {
        sendToOnboarding();
      }
      return Promise.reject(new ApiError(status, data));
    }
    const status = error.status || StatusCodes.INTERNAL_SERVER_ERROR;
    return Promise.reject(new ApiError(status, { statusCode: status, message: error.message || 'Network or connection failure' }));
  },
);

/** A signed-in account without a lab must finish onboarding; a full reload drops all cached lab data. */
function sendToOnboarding(): void {
  if (typeof window === 'undefined') return;
  if (!window.location.pathname.startsWith('/onboarding')) {
    window.location.href = '/onboarding';
  }
}

const unwrap = <T>(response: AxiosResponse<T>): T => response.data;

/** Typed helpers: each resolves to the response body. Services call these, never axios directly. */
export const api = {
  get: <T>(url: string, config?: AxiosRequestConfig) => apiClient.get<T>(url, config).then(unwrap),
  post: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) => apiClient.post<T>(url, body, config).then(unwrap),
  put: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) => apiClient.put<T>(url, body, config).then(unwrap),
  patch: <T>(url: string, body?: unknown, config?: AxiosRequestConfig) => apiClient.patch<T>(url, body, config).then(unwrap),
  delete: <T = void>(url: string, config?: AxiosRequestConfig) => apiClient.delete<T>(url, config).then(unwrap),
  /** Binary downloads (PDFs). */
  getBlob: (url: string, config?: AxiosRequestConfig) =>
    apiClient.get<Blob>(url, { ...config, responseType: 'blob' }).then(unwrap),
};
