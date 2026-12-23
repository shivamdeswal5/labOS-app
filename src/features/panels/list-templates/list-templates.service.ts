import { api } from '@/config/api-client';
import type { PanelTemplate } from './list-templates.interface';

/** Postgres decimals arrive as text. */
type PanelTemplateResponse = Omit<PanelTemplate, 'defaultPrice'> & { defaultPrice: number | string };

export async function listTemplates(): Promise<PanelTemplate[]> {
  const templates = await api.get<PanelTemplateResponse[]>('/panels/templates/all');
  return templates.map((template) => ({ ...template, defaultPrice: Number(template.defaultPrice) }));
}
