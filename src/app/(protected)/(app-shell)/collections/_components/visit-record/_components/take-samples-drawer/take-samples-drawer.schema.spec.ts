import { describe, expect, it } from 'vitest';
import { takeSamplesSchema, type TakeSamplesValues } from './take-samples-drawer.schema';

const values = (changes: Partial<TakeSamplesValues> = {}): TakeSamplesValues => ({
  isIdentityChecked: true,
  lastMeal: 'LONG_AGO',
  tubes: [{ specimen: 'EDTA', barcode: 'LB-1' }, { specimen: 'Serum', barcode: 'LB-2' }],
  advance: undefined,
  advanceMethod: 'CASH',
  ...changes,
});
const errorsOf = (changes: Partial<TakeSamplesValues>) =>
  takeSamplesSchema({ isFastingRequired: true, bill: 500 }).safeParse(values(changes)).error?.issues.map(({ message }) => message) ?? [];

describe('Taking samples at home', () => {
  it('needs the identity check, the answer about food and a label on every tube', () => {
    expect(errorsOf({})).toEqual([]);
    expect(errorsOf({ isIdentityChecked: false })).toEqual(['Ask for the name and age first']);
    expect(errorsOf({ lastMeal: '' })).toEqual(['Ask when they last ate']);
    expect(errorsOf({ tubes: [{ specimen: 'EDTA', barcode: ' ' }] })).toEqual(['Type the label number']);
    expect(errorsOf({ tubes: [{ specimen: 'EDTA', barcode: 'LB-1' }, { specimen: 'Serum', barcode: 'LB-1 ' }] })).toEqual(['Another tube has this number']);
  });

  it('takes no advance above the bill', () => {
    expect(errorsOf({ advance: 500 })).toEqual([]);
    expect(errorsOf({ advance: 501 })).toEqual(['The bill is only ₹500']);
  });
});
