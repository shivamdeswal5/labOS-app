import type { Control } from 'react-hook-form';
import { CheckboxField } from '@/components/form/checkbox-field';
import { NumberField } from '@/components/form/number-field';
import type { PanelTemplate } from '@/features/panels/list-templates/list-templates.interface';
import type { TestCatalogValues } from '../../step-test-catalog.schema';

interface TemplateRowProps {
  template: PanelTemplate;
  index: number;
  control: Control<TestCatalogValues>;
}

export function TemplateRow({ template, index, control }: TemplateRowProps) {
  return (
    <div className="flex items-start justify-between gap-4 px-4 py-3">
      <CheckboxField control={control} name={`tests.${index}.isSelected`} label={template.name} description={template.category} />
      <NumberField control={control} name={`tests.${index}.price`} label="Price (₹)" min={0} className="w-24 shrink-0" />
    </div>
  );
}
