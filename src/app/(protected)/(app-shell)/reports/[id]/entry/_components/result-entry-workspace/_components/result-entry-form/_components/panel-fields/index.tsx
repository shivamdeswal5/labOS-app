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
      <div className="flex items-center justify-between pb-1.5 border-b border-border/80 text-xs text-muted-foreground">
        <h3 className="font-semibold uppercase tracking-wider">{panel.name}</h3>
        <span>{panel.category}</span>
      </div>

      {panel.sections.map((section) => (
        <div key={section.id} className="space-y-2">
          <h4 className="px-2.5 py-1 bg-muted/60 rounded-md text-xs font-semibold uppercase tracking-wide text-foreground">{section.name}</h4>
          <div className="grid grid-cols-12 gap-2 px-2.5 py-1 text-[11px] font-mono uppercase text-muted-foreground">
            <span className="col-span-5 sm:col-span-4">Test</span>
            <span className="col-span-4">Result</span>
            <span className="col-span-1 sm:col-span-2 text-center">Unit</span>
            <span className="col-span-2 text-right">Normal range</span>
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
