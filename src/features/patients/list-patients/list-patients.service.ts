import { api } from '@/config/api-client';
import type { Page, PageRequest } from '@/lib/page';
import type { ListedPatient } from '../patients.interface';

/** Latest visit first. `search` matches name, phone or patient number. */
export const listPatients = (search: string, page: PageRequest): Promise<Page<ListedPatient>> =>
  api.get<Page<ListedPatient>>('/patients', { params: { search: search || undefined, ...page } });
