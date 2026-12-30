import type { MasterPanel, MasterParameter } from '@/features/panels/panels.interface';

/** An `id` marks an existing row. */
export interface PanelSectionRequest {
  id?: string;
  name: string;
  sortOrder: number;
  parameters: (Omit<MasterParameter, 'id' | 'referenceText'> & { id?: string })[];
}

/** Only what is given changes. `sections`, when given, is all of them: a row left out is removed. */
export type UpdatePanelRequest = Partial<
  Pick<MasterPanel, 'name' | 'code' | 'category' | 'price' | 'cost' | 'specimens' | 'tatMinutes' | 'isOffered' | 'needsFasting'>
> & { sections?: PanelSectionRequest[] };
