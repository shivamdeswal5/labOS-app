import { api } from '@/config/api-client';
import type { StaffMember } from '../labs.interface';
import type { UpdateProfileDto } from './update-profile.interface';

export const updateProfile = (dto: UpdateProfileDto): Promise<StaffMember> => api.put<StaffMember>('/labs/me', dto);
