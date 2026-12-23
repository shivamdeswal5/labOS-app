import { formatReferenceRange } from '@/lib/reference-range';
import type { MasterPanel, MasterParameter, MasterSection } from './panels.interface';

/** A panel as the backend sends it (GET, PUT /panels). */
export type PanelResponse = Omit<MasterPanel, 'price' | 'sections'> & {
  /** Postgres decimals arrive as text. */
  price: number | string;
  sections: (Omit<MasterSection, 'parameters'> & { parameters: Omit<MasterParameter, 'referenceText'>[] })[];
};

const bySortOrder = (a: { sortOrder: number }, b: { sortOrder: number }) => a.sortOrder - b.sortOrder;

export const toMasterPanel = (panel: PanelResponse): MasterPanel => ({
  ...panel,
  category: /haematology/i.test(panel.category) ? 'Hematology' : panel.category,
  price: Number(panel.price),
  sections: [...panel.sections].sort(bySortOrder).map((section) => ({
    ...section,
    parameters: [...section.parameters]
      .sort(bySortOrder)
      .map((parameter) => ({ ...parameter, referenceText: formatReferenceRange(parameter.normalRange) })),
  })),
});
