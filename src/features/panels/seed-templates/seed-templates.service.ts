import { api } from '@/config/api-client';
import type { SeedTemplatesDto } from './seed-templates.interface';

/** Copies the chosen ready-made panels into the lab's own catalogue. One the lab already has is left as it is. */
export const seedTemplates = (dto: SeedTemplatesDto): Promise<unknown> => api.post('/panels/templates/seed', dto);
