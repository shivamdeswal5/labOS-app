import { api } from '@/config/api-client';
import type { StaffMember } from '../labs.interface';

export const listMembers = (): Promise<StaffMember[]> => api.get<StaffMember[]>('/labs/members');
