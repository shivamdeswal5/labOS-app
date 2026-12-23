import { api } from '@/config/api-client';
import type { AddMemberDto, AddMemberResult } from './add-member.interface';

export const addMember = (dto: AddMemberDto): Promise<AddMemberResult> => api.post<AddMemberResult>('/labs/members', dto);
