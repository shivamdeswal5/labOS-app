import type { MasterPanel } from '@/features/panels/panels.interface';
import type { UpdatePanelRequest } from '@/features/panels/update-panel/update-panel.interface';
import { toAgeRows } from './panel-editor.age-rows';
import { readRange, splitChoices, type PanelEditorValues } from './panel-editor.schema';

export const EMPTY_PARAMETER: PanelEditorValues['sections'][number]['parameters'][number] = {
  name: '',
  nameLocal: null,
  unit: '',
  inputType: 'NUMBER',
  choices: '',
  method: null,
  referenceText: '',
  ageRows: [],
  savedRange: null,
};

export const toFormValues = (panel: MasterPanel): PanelEditorValues => ({
  name: panel.name,
  category: panel.category,
  price: panel.price,
  specimenType: panel.specimenType ?? '',
  tatMinutes: panel.tatMinutes ?? undefined,
  sections: panel.sections.map((section) => ({
    savedId: section.id,
    name: section.name,
    parameters: section.parameters.map((parameter) => ({
      savedId: parameter.id,
      name: parameter.name,
      nameLocal: parameter.nameLocal,
      unit: parameter.unit ?? '',
      inputType: parameter.inputType,
      choices: (parameter.options ?? []).join(', '),
      method: parameter.method,
      referenceText: parameter.referenceText,
      criticalLow: parameter.normalRange?.panicLow,
      criticalHigh: parameter.normalRange?.panicHigh,
      ageRows: toAgeRows(parameter.normalRange?.ages ?? []),
      savedRange: parameter.normalRange?.type === 'by_age' ? null : parameter.normalRange,
    })),
  })),
});

export const toPayload = (values: PanelEditorValues): UpdatePanelRequest => ({
  name: values.name,
  category: values.category,
  price: values.price,
  specimenType: values.specimenType || null,
  tatMinutes: values.tatMinutes ?? null,
  sections: values.sections.map((section, sectionIndex) => ({
    id: section.savedId,
    name: section.name,
    sortOrder: sectionIndex + 1,
    parameters: section.parameters.map((parameter, parameterIndex) => {
      const range = readRange(parameter);
      const choices = splitChoices(parameter.choices);
      return {
        id: parameter.savedId,
        name: parameter.name,
        nameLocal: parameter.nameLocal,
        unit: parameter.unit || null,
        inputType: parameter.inputType,
        options: choices.length > 0 ? choices : null,
        method: parameter.method,
        // The schema has already refused 'invalid'.
        normalRange: range === 'invalid' ? null : range,
        sortOrder: parameterIndex + 1,
      };
    }),
  })),
});
