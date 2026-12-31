import { AxiosError, AxiosHeaders, type AxiosAdapter, type InternalAxiosRequestConfig } from 'axios';
import { describe, expect, it, vi } from 'vitest';

vi.mock('./supabase-browser', () => ({
  supabaseBrowser: { auth: { getSession: async () => ({ data: { session: { access_token: 'token-1' } } }) } },
}));

const { api } = await import('./api-client');
const { ApiError, describeFailure, isTemporary } = await import('./api-error');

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

  const loseConnection: AxiosAdapter = async (config) => {
    throw new AxiosError('Network Error', 'ERR_NETWORK', config);
  };

  it('tells a reader there is no connection', async () => {
    const request = api.get('/reports', { adapter: loseConnection });
    await expect(request).rejects.toBeInstanceOf(ApiError);
    await expect(request).rejects.toThrow('No connection to Pathiq');
  });

  it('never calls a save without an answer a failed save', async () => {
    await expect(api.post('/invoices/i-1/pay', {}, { adapter: loseConnection })).rejects.toThrow('we cannot tell if this was saved');
    await expect(api.post('/reports', {}, { adapter: respondWith(504, '<html>') })).rejects.toThrow('we cannot tell if this was saved');
  });

  it('does not say "not saved" when nobody can know it', async () => {
    const lost = await api.post('/reports', {}, { adapter: loseConnection }).catch((error: Error) => error);
    expect(describeFailure('The sample was not registered', lost as Error)).not.toContain('not registered');
    expect(describeFailure('The sample was not registered', new ApiError(400, 'Choose a test'))).toBe('The sample was not registered: Choose a test');
  });

  it('does not show the inside of a server fault', async () => {
    const body = { statusCode: 500, message: 'duplicate key value violates unique constraint' };
    await expect(api.post('/reports', {}, { adapter: respondWith(500, body) })).rejects.toThrow('Something went wrong on our side');
  });

  it('reads the reason of a failed PDF download', async () => {
    const body = new Blob([JSON.stringify({ statusCode: 403, message: 'The report is not signed' })], { type: 'application/json' });
    await expect(api.getBlob('/reports/r-1/pdf', { adapter: respondWith(403, body) })).rejects.toThrow('The report is not signed');
  });

  it('asks again only after a lost connection or a server fault', () => {
    expect([0, 500, 503].map((status) => isTemporary(new ApiError(status, '')))).toEqual([true, true, true]);
    expect([400, 401, 403, 404, 409].some((status) => isTemporary(new ApiError(status, '')))).toBe(false);
  });
});
