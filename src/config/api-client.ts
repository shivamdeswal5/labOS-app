import axios, { type AxiosError, type AxiosRequestConfig, type AxiosResponse } from 'axios';
import { StatusCodes } from 'http-status-codes';
import { NO_ANSWER, toApiError, type ApiErrorResponse } from './api-error';
import { supabaseBrowser } from './supabase-browser';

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
  async (error: AxiosError<ApiErrorResponse | Blob>) => {
    const isSave = error.config?.method?.toLowerCase() !== 'get';
    if (!error.response) throw toApiError(NO_ANSWER, undefined, isSave);

    const { status, data } = error.response;
    const body = data instanceof Blob ? await readErrorBlob(data) : data;
    if (status === StatusCodes.FORBIDDEN && body?.message?.includes(NO_LAB_MESSAGE)) sendToOnboarding();
    throw toApiError(status, body, isSave);
  },
);

/** A failed PDF download also gets its error as a file. */
async function readErrorBlob(blob: Blob): Promise<ApiErrorResponse | undefined> {
  // A proxy in front of the backend answers with an HTML page.
  return blob.type.includes('json') ? JSON.parse(await blob.text()) : undefined;
}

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
