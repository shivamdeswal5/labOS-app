import type { MasterParameter } from '@/features/panels/panels.interface';

/** An `id` marks an existing row. A row left out is removed. */
export interface UpdatePanelRequest {
  name: string;
  category: string;
  price: number;
  specimenType: string | null;
  tatMinutes: number | null;
  sections: {
    id?: string;
    name: string;
    sortOrder: number;
    parameters: (Omit<MasterParameter, 'id' | 'referenceText'> & { id?: string })[];
  }[];
}
