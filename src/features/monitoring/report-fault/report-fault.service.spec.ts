import { beforeEach, describe, expect, it, vi } from 'vitest';

const post = vi.fn(() => Promise.resolve());
vi.mock('@/config/api-client', () => ({ api: { post } }));

describe('reportFault', () => {
  let reportFault: (error: unknown) => void;
  let ApiError: typeof import('@/config/api-error').ApiError;

  beforeEach(async () => {
    vi.resetModules();
    post.mockClear();
    ({ reportFault } = await import('./report-fault.service'));
    ({ ApiError } = await import('@/config/api-error'));
  });

  it('sends the same fault once', () => {
    reportFault(new Error('broken'));
    reportFault(new Error('broken'));
    expect(post).toHaveBeenCalledOnce();
  });

  it('stays quiet about refusals from the backend, extensions and things that are not errors', () => {
    reportFault(new ApiError(404, 'Not found'));
    reportFault(Object.assign(new Error('x'), { stack: 'at chrome-extension://abc/a.js:1:1' }));
    reportFault('text');
    expect(post).not.toHaveBeenCalled();
  });

  it('stops after ten, so a loop cannot flood us', () => {
    for (let count = 0; count < 15; count++) reportFault(new Error(`broken ${count}`));
    expect(post).toHaveBeenCalledTimes(10);
  });
});
