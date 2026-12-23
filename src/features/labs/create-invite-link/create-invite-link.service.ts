import { api } from '@/config/api-client';
import type { CreateInviteLinkResult } from './create-invite-link.interface';

/** POST /labs/members/:id/invite-link: a fresh single-use sign-in link (expired invite or forgotten password). */
export const createInviteLink = (memberId: string): Promise<CreateInviteLinkResult> =>
  api.post<CreateInviteLinkResult>(`/labs/members/${memberId}/invite-link`, {});
