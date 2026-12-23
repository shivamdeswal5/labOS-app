import type { ParameterInputType } from '@/features/panels/panels.interface';

export interface CreatePanelRequest {
  name: string;
  code?: string;
  category: string;
  price: number;
  specimenType: string;
  tatMinutes?: number;
  sections: { name: string; sortOrder: number; parameters: { name: string; inputType: ParameterInputType; sortOrder: number }[] }[];
}
