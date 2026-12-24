import type { SexEnum } from '@/features/patients/patients.interface';
import type { PrintedPanel } from '@/features/reports/reports.interface';
import { ParameterRow } from '../parameter-row';

interface PanelFieldsProps {
  panel: PrintedPanel;
  values: Record<string, string>;
  patientSex?: SexEnum;
  isDisabled: boolean;
  onValueChange: (parameterId: string, value: string) => void;
}

/** One panel: its sections, each with a row per test. */
export function PanelFields({ panel, values, patientSex, isDisabled, onValueChange }: PanelFieldsProps) {
  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between pb-1.5 border-b border-border/80 text-sm text-muted-foreground">
        <h3 className="text-base font-semibold text-foreground">{panel.name}</h3>
        <span>{panel.category}</span>
      </div>

      {panel.sections.map((section) => (
        <div key={section.id} className="space-y-2">
          <h4 className="px-2.5 py-1 bg-muted/60 rounded-md font-semibold">{section.name}</h4>
          <div className="hidden grid-cols-[minmax(0,5fr)_minmax(7rem,4fr)_minmax(0,2fr)_minmax(0,3fr)] gap-x-3 px-3 text-sm text-muted-foreground sm:grid">
            <span>Test</span>
            <span>Result</span>
            <span>Unit</span>
            <span>Normal range</span>
          </div>
          <div className="space-y-1">
            {section.parameters.map((parameter) => (
              <ParameterRow
                key={parameter.id}
                parameter={parameter}
                value={values[parameter.id] ?? ''}
                patientSex={patientSex}
                isDisabled={isDisabled}
                onChange={(value) => onValueChange(parameter.id, value)}
              />
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
