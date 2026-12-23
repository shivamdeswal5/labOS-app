import { api } from '@/config/api-client';
import type { CreateLabDto } from './create-lab.interface';

export const createLab = (dto: CreateLabDto): Promise<unknown> => api.post('/labs', dto);
