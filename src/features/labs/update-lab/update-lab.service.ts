import { api } from '@/config/api-client';
import type { LabProfile } from '../labs.interface';
import type { UpdateLabDto } from './update-lab.interface';

export const updateLab = (dto: UpdateLabDto): Promise<LabProfile> => api.put<LabProfile>('/labs/current', dto);
