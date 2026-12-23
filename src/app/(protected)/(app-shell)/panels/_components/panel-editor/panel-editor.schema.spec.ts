import { describe, expect, it } from 'vitest';
import { toAgeRows } from './panel-editor.age-rows';
import { EMPTY_PARAMETER } from './panel-editor.formatter';
import { panelEditorSchema, readRange } from './panel-editor.schema';

const saved = { type: 'numeric' as const, min: 3.5, max: 5.1, panicLow: 2.5, panicHigh: 6.5 };
const potassium = { ...EMPTY_PARAMETER, name: 'Potassium', referenceText: '3.5 - 5.1', criticalLow: 2.5, criticalHigh: 6.5, savedRange: saved };
const inPanel = (parameter: typeof potassium) => ({
  name: 'Electrolytes',
  category: 'BIOCHEMISTRY',
  price: 300,
  specimenType: '',
  sections: [{ name: 'Main', parameters: [parameter] }],
});

describe('test editor: critical limits', () => {
  it('saves what is shown when nothing was changed', () => {
    expect(readRange(potassium)).toEqual(saved);
  });

  it('saves changed limits, also together with a changed range', () => {
    expect(readRange({ ...potassium, referenceText: '3.6 - 5.2', criticalHigh: 6 })).toEqual({ type: 'numeric', min: 3.6, max: 5.2, panicLow: 2.5, panicHigh: 6 });
  });

  it('drops the limits when the result becomes text', () => {
    expect(readRange({ ...potassium, inputType: 'TEXT', referenceText: 'Normal' })).toEqual({ type: 'text', text: 'Normal' });
  });

  it('saves ranges by age as they were read, and drops them when the result becomes text', () => {
    const ages = [{ sex: 'MALE' as const, from: { value: 18, unit: 'years' as const }, min: 3.5, max: 5.1, panicLow: 2.5 }];
    const parameter = { ...EMPTY_PARAMETER, name: 'Potassium', ageRows: toAgeRows(ages) };
    expect(readRange(parameter)).toEqual({ type: 'by_age', ages });
    expect(readRange({ ...parameter, inputType: 'TEXT' })).toBeNull();
    expect(readRange({ ...parameter, ageRows: [] })).toBeNull();
  });

  it('shows an overlap at the row that is wrong', () => {
    const ageRows = toAgeRows([{ min: 1 }, { from: { value: 18, unit: 'years' }, min: 2 }]);
    const result = panelEditorSchema.safeParse(inPanel({ ...potassium, ageRows }));
    expect(result.error?.issues.map(({ path }) => path.join('.'))).toEqual(['sections.0.parameters.0.ageRows.1.from']);
  });

  it('shows the error at the field that is wrong', () => {
    const result = panelEditorSchema.safeParse(inPanel({ ...potassium, criticalLow: 4 }));
    expect(result.error?.issues.map(({ path }) => path.join('.'))).toEqual(['sections.0.parameters.0.criticalLow']);
    expect(panelEditorSchema.safeParse(inPanel(potassium)).success).toBe(true);
  });
});
