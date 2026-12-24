import { StatusCodes } from 'http-status-codes';
import { api } from '@/config/api-client';
import { ApiError } from '@/config/api-error';
import type { CurrentProfile } from './get-profile.interface';

/** GET /labs/me. `null` means the account has no profile yet (it is still onboarding); other failures throw. */
export async function getProfile(): Promise<CurrentProfile | null> {
  try {
    return await api.get<CurrentProfile>('/labs/me');
  } catch (error) {
    if (error instanceof ApiError && error.statusCode === StatusCodes.NOT_FOUND) return null;
    throw error;
  }
}
