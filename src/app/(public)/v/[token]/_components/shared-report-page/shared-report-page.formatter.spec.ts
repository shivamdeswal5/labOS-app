import { describe, expect, it } from 'vitest';
import type { SharedReport, StructuredNormalRange } from '@/features/reports/reports.interface';
import { describePatient, describeUsual, readForPatient, toHeadline, unitAfter } from './shared-report-page.formatter';

const HB: StructuredNormalRange = { type: 'numeric', min: 12, max: 15.5, panicLow: 7 };

const aReport = (results: { value: string; range: StructuredNormalRange | null; nameLocal?: string }[]) =>
  ({
    patient: { name: 'Asha Devi', patientNumber: 'P-1', sex: 'FEMALE', age: '31 yrs' },
    createdAt: '2026-12-24T06:00:00Z',
    reportPanels: [
      {
        panelId: 'p',
        panel: {
          sections: [{ parameters: results.map(({ range, nameLocal }, index) => ({ id: String(index), name: `Test ${index}`, nameLocal, unit: 'g/dL', normalRange: range })) }],
        },
      },
    ],
    values: results.map(({ value }, index) => ({ parameterId: String(index), value })),
  }) as unknown as SharedReport;

const headlineOf = (report: SharedReport, hasOtherLabResults = false) => toHeadline(readForPatient(report, 'en'), hasOtherLabResults, 'en');

describe('the first line a patient reads', () => {
  it('asks to speak to a doctor today only for a critical result', () => {
    expect(headlineOf(aReport([{ value: '6.4', range: HB }, { value: '11', range: HB }]))).toEqual({
      title: 'Please speak to a doctor today',
      detail: 'Test 0: Very low.',
    });
    expect(headlineOf(aReport([{ value: '11', range: HB }])).title).toBe('1 result is outside normal');
  });

  it('says that all is normal only when every result was compared', () => {
    expect(headlineOf(aReport([{ value: '13', range: HB }])).title).toBe('All your results are normal');
    expect(headlineOf(aReport([{ value: '13', range: HB }, { value: 'B positive', range: null }])).title).toBe('Your report is ready');
    expect(headlineOf(aReport([{ value: '13', range: HB }]), true).title).toBe('Your report is ready');
    expect(headlineOf(aReport([])).title).toBe('Your report is ready');
  });
});

describe('the words around a result', () => {
  it('uses the Hindi name when there is one', () => {
    const { normal } = readForPatient(aReport([{ value: '13', range: HB, nameLocal: 'हीमोग्लोबिन' }, { value: '13', range: HB }]), 'hi');
    expect(normal.map(({ name }) => name)).toEqual(['हीमोग्लोबिन', 'Test 1']);
  });

  it('writes the range in words and leaves out a missing one', () => {
    const describe = (range: StructuredNormalRange | null) => describeUsual(readForPatient(aReport([{ value: '13', range }]), 'en')[range ? 'normal' : 'notChecked'][0], 'en');
    expect(describe(HB)).toBe('Normal is 12 to 15.5 g/dL');
    expect(describe({ type: 'numeric', max: 200 })).toBe('Normal is up to 200 g/dL');
    expect(describe(null)).toBeNull();
  });

  it('does not write a unit twice', () => {
    expect(unitAfter('0-5 /HPF', '/HPF')).toBe('');
    expect(unitAfter('13', 'g/dL')).toBe('g/dL');
  });

  it('keeps the unit of the age', () => {
    expect(describePatient(aReport([]), 'en')).toBe('Asha Devi, 31 years. 24 December 2026');
    expect(describePatient({ ...aReport([]), patient: { name: 'Anaya', patientNumber: 'P-2', age: '5 months' } as SharedReport['patient'] }, 'hi')).toMatch(/^Anaya, 5 महीने।/);
  });
});
