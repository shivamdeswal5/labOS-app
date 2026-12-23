import { api } from '@/config/api-client';
import type { StaffMember } from '../labs.interface';
import type { UpdateMemberRegistrationRequest } from './update-member-registration.interface';

export const updateMemberRegistration = ({ memberId, ...body }: UpdateMemberRegistrationRequest): Promise<StaffMember> =>
  api.put<StaffMember>(`/labs/members/${memberId}/registration`, body);
