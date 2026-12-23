import { AxiosError, AxiosHeaders, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';
import { describe, expect, it, vi } from 'vitest';

vi.mock('./supabase-browser', () => ({
  supabaseBrowser: { auth: { getSession: async () => ({ data: { session: { access_token: 'token-1' } } }) } },
}));

const { api, ApiError } = await import('./api-client');

const respondWith =
  (status: number, data: unknown): AxiosAdapter =>
  async (config: InternalAxiosRequestConfig) => {
    const response = { status, data, statusText: '', headers: {}, config };
    if (status >= 400) {
      throw new AxiosError('failed', String(status), config, null, response);
    }
    return response;
  };

describe('api client', () => {
  it('resolves to the response body and sends the session token', async () => {
    let sentAuthorization: unknown;
    const adapter: AxiosAdapter = async (config) => {
      sentAuthorization = AxiosHeaders.from(config.headers).get('Authorization');
      return respondWith(200, { id: 'r-1' })(config);
    };
    await expect(api.get<{ id: string }>('/reports/r-1', { adapter })).resolves.toEqual({ id: 'r-1' });
    expect(sentAuthorization).toBe('Bearer token-1');
  });

  it('rejects with ApiError carrying the status and the backend message', async () => {
    const request = api.get('/reports', { adapter: respondWith(403, { statusCode: 403, message: 'Not allowed' }) });
    await expect(request).rejects.toBeInstanceOf(ApiError);
    await expect(request).rejects.toMatchObject({ statusCode: 403, message: 'Not allowed' });
  });

  it('joins validation messages into one readable message', async () => {
    const body = { statusCode: 400, message: ['email must be an email', 'role is required'] };
    await expect(api.post('/labs/members', {}, { adapter: respondWith(400, body) })).rejects.toMatchObject({
      message: 'email must be an email; role is required',
    });
  });

  it('turns a network failure into ApiError instead of a raw axios error', async () => {
    const adapter: AxiosAdapter = async (config) => {
      throw new AxiosError('Network Error', 'ERR_NETWORK', config);
    };
    const request = api.get('/reports', { adapter });
    await expect(request).rejects.toBeInstanceOf(ApiError);
    await expect(request).rejects.toMatchObject({ message: 'Network Error' });
  });
});
