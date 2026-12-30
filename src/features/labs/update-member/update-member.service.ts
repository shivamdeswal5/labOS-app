import { api } from '@/config/api-client';
import type { StaffMember } from '../labs.interface';
import type { UpdateMemberRequest } from './update-member.interface';

export const updateMember = ({ memberId, ...body }: UpdateMemberRequest): Promise<StaffMember> =>
  api.patch<StaffMember>(`/labs/members/${memberId}`, body);
