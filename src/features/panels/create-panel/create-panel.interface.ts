import type { ParameterInputType } from '@/features/panels/panels.interface';

export interface CreatePanelRequest {
  name: string;
  code: string | null;
  category: string;
  price: number;
  /** One entry per tube. */
  specimens: string[];
  tatMinutes: number | null;
  cost: number | null;
  needsFasting: boolean;
  sections: { name: string; sortOrder: number; parameters: { name: string; inputType: ParameterInputType; sortOrder: number }[] }[];
}
