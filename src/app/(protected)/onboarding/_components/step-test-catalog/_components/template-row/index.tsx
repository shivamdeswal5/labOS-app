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
    <div className="flex items-center justify-between gap-4 py-2.5">
      <CheckboxField control={control} name={`tests.${index}.isSelected`} label={template.name} description={template.category} />
      <div className="flex shrink-0 items-center gap-2">
        <span aria-hidden="true">₹</span>
        <NumberField
          control={control}
          name={`tests.${index}.price`}
          label={<span className="sr-only">Price of {template.name} (₹)</span>}
          min={0}
          className="w-24 space-y-0"
        />
      </div>
    </div>
  );
}
