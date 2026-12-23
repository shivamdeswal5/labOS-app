import type { SeedTemplatesDto } from '@/features/panels/seed-templates/seed-templates.interface';
import type { TestCatalogValues } from './step-test-catalog.schema';

export function toSeedTemplatesDto({ tests }: TestCatalogValues): SeedTemplatesDto {
  const chosen = tests.filter(({ isSelected }) => isSelected);
  return {
    templateIds: chosen.map(({ templateId }) => templateId),
    prices: chosen.flatMap(({ templateId, price }) => (price === undefined ? [] : [{ templateId, price }])),
  };
}
