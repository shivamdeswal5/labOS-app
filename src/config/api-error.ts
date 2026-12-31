import { StatusCodes } from 'http-status-codes';

/** The error body every backend error returns (AllExceptionsFilter). */
export interface ApiErrorResponse {
  statusCode: number;
  message: string;
  error?: string;
  details?: unknown;
  path?: string;
  timestamp?: string;
}

/** `statusCode` when no answer came back at all. */
export const NO_ANSWER = 0;

/** Every failed request rejects with this. `message` is ready to show to staff. */
export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const SAVE_NOT_CONFIRMED =
  'The connection was lost, so we cannot tell if this was saved. Check your connection, then look whether it is there before you try again.';
const SERVER_FAULT = 'Something went wrong on our side. Please try again in a minute.';

/** Our words where the backend's own message would not help. Every other message comes from the backend. */
const MESSAGES: Partial<Record<number, string>> = {
  [NO_ANSWER]: 'No connection to Pathiq. Check your internet and try again.',
  [StatusCodes.UNAUTHORIZED]: 'You have been signed out. Sign in again to continue.',
  [StatusCodes.TOO_MANY_REQUESTS]: 'Too many tries in a short time. Wait a minute, then try again.',
  [StatusCodes.INTERNAL_SERVER_ERROR]: SERVER_FAULT,
  [StatusCodes.BAD_GATEWAY]: SERVER_FAULT,
  [StatusCodes.GATEWAY_TIMEOUT]: SERVER_FAULT,
};

/** The backend may have finished the work although its answer never arrived. */
const isAnswerLost = (statusCode: number) =>
  [NO_ANSWER, StatusCodes.BAD_GATEWAY, StatusCodes.GATEWAY_TIMEOUT].includes(statusCode);

const isSaveUnconfirmed = (error: Error): boolean => error.message === SAVE_NOT_CONFIRMED;

/** "The bill was not saved: why", unless nobody can know that: then only that the connection was lost. */
export const describeFailure = (whatFailed: string, error: Error): string =>
  isSaveUnconfirmed(error) ? error.message : `${whatFailed}: ${error.message}`;

export function toApiError(statusCode: number, body: ApiErrorResponse | undefined, isSave: boolean): ApiError {
  if (isSave && isAnswerLost(statusCode)) return new ApiError(statusCode, SAVE_NOT_CONFIRMED);
  return new ApiError(statusCode, MESSAGES[statusCode] ?? body?.message ?? SERVER_FAULT);
}

/** Worth asking once more: the connection dropped or the server had a fault. A refusal stays a refusal. */
export const isTemporary = (error: Error): boolean =>
  error instanceof ApiError && (error.statusCode === NO_ANSWER || error.statusCode >= StatusCodes.INTERNAL_SERVER_ERROR);

export const isNotFound = (error: Error | null): boolean =>
  error instanceof ApiError && error.statusCode === StatusCodes.NOT_FOUND;
