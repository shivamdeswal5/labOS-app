import { describe, expect, it } from 'vitest';
import type { CollectionRequest } from '@/features/collections/collections.interface';
import { billOf, describePersonShort, groupVisits, historyOf, tubesOf } from './visits.formatter';

const visit = (changes: Partial<CollectionRequest> = {}) =>
  ({ id: 'v1', status: 'REQUESTED', testNames: ['CBC', 'HbA1c', 'Thyroid'], samples: [], assignedPhlebotomistName: 'Ramesh Kumar', ...changes }) as CollectionRequest;
const EDTA = '2.0 mL EDTA whole blood (purple top)';
const panels = [
  { name: 'CBC', specimens: [EDTA], price: 350 },
  { name: 'HbA1c', specimens: [EDTA], price: 400 },
  { name: 'Thyroid', specimens: ['3 mL serum (yellow top)'], price: 450 },
  { name: 'Vitamin D', specimens: ['3 mL serum (yellow top)'], price: 1200 },
];

describe('Home visits', () => {
  it('lists each tube once, with only the booked tests', () => {
    expect(tubesOf(visit(), panels).map(({ name, tests }) => [name, tests])).toEqual([
      ['Purple tube', ['CBC', 'HbA1c']],
      ['Yellow tube', ['Thyroid']],
    ]);
    expect(billOf(visit(), panels)).toBe(1200);
  });

  it('says so when a test has no tube set, also when the lab renamed the test', () => {
    expect(tubesOf(visit({ testNames: ['CBC', 'Old name'] }), panels).at(-1)).toMatchObject({ name: 'Tube not set', tests: ['Old name'] });
    expect(tubesOf(visit({ testNames: [] }), panels)).toHaveLength(1);
  });

  it('shows the tubes that were taken instead of those to take', () => {
    const samples = [{ id: 's1', collectionRequestId: 'v1', specimen: EDTA, barcode: 'LB-1', isMissing: true, createdAt: '' }];
    expect(tubesOf(visit({ samples }), panels)).toEqual([
      { key: 's1', specimen: EDTA, name: 'Purple tube', tests: ['CBC', 'HbA1c'], barcode: 'LB-1', isMissing: true },
    ]);
  });

  it('puts first what nobody takes care of yet', () => {
    const groups = groupVisits([visit({ status: 'CANCELLED' }), visit({ status: 'IN_TRANSIT' }), visit()]);
    expect(groups.map(({ title }) => title)).toEqual(['Nobody is going yet', 'To visit', 'Cancelled']);
    expect(describePersonShort(groups[1].visits[0])).toBe('Ramesh is on the way');
  });

  it('writes down a missing tube, food and an advance', () => {
    const sample = { collectionRequestId: 'v1', specimen: EDTA, createdAt: '' };
    const history = historyOf(
      visit({
        createdAt: '2026-01-05T04:00:00Z', collectedAt: '2026-01-06T04:00:00Z', deliveredToLabAt: '2026-01-06T05:00:00Z',
        isFastingConfirmed: false, advanceAmount: '200.00', advanceMethod: 'UPI',
        samples: [{ ...sample, id: 'a', barcode: 'LB-1', isMissing: false }, { ...sample, id: 'b', barcode: 'LB-2', isMissing: true }],
      }),
    );
    expect(history.map(({ text }) => text)).toEqual([
      'Booked',
      '2 samples taken by Ramesh Kumar. The patient had eaten. ₹200 advance, UPI',
      '1 tube arrived. Missing: purple tube LB-2',
    ]);
  });
});
