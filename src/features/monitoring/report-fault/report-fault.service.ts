import { ApiError } from '@/config/api-error';
import { api } from '@/config/api-client';

const MAX_PER_PAGE_LOAD = 10;
const reported = new Set<string>();

/** Faults of the browser's extensions, and those it hides from us, say nothing about our code. */
const isOurs = ({ message, stack = '' }: Error) => !stack.includes('-extension://') && message !== 'Script error.';

/** Tells us that our own code broke. The backend removes everything that could describe a patient. */
export function reportFault(error: unknown): void {
  // An answer from the backend is not a fault here: the backend records its own.
  if (!(error instanceof Error) || error instanceof ApiError || !isOurs(error)) return;
  if (reported.has(error.message) || reported.size >= MAX_PER_PAGE_LOAD) return;
  reported.add(error.message);

  const { message, stack } = error;
  api
    .post('/monitoring/faults', {
      message: (message || error.name).slice(0, 2000),
      stack: stack?.slice(0, 10_000),
      path: window.location.pathname,
    })
    // The page already tells the person what broke; a second message about the message would not help.
    .catch(() => undefined);
}
