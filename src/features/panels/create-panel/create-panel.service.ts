import { api } from '@/config/api-client';
import type { CreatePanelRequest } from './create-panel.interface';

export const createPanel = (request: CreatePanelRequest): Promise<{ id: string }> => api.post<{ id: string }>('/panels', request);
