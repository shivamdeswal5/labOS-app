import { queryOptions } from '@tanstack/react-query';
import { labsQueryKeys } from '../labs.query-keys';
import { getProfile } from './get-profile.service';

/** Shared by the sign-in, the check for a lab and every screen, so the profile is asked for once and not by each. */
export const profileQuery = (userId: string | undefined) =>
  queryOptions({ queryKey: labsQueryKeys.profile(userId), queryFn: getProfile, staleTime: 60_000 });
