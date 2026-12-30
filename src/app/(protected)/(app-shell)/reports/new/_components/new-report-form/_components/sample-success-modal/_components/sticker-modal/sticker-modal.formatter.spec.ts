import { expect, it } from 'vitest';
import type { RegisteredSample } from '../../sample-success-modal.interface';
import { toStickers } from './sticker-modal.formatter';

const panel = (name: string, ...specimens: string[]) => ({ id: name, name, category: 'Biochemistry', price: 100, sortOrder: 1, specimens });
const stickersFor = (...panels: RegisteredSample['panels']) =>
  toStickers({
    reportId: 'r-1',
    reportNumber: 'R-1',
    registeredAt: '2026-12-24T06:30:00Z',
    patient: { id: 'p-1', patientNumber: 'P-1', name: 'Asha', createdAt: '2026-12-24T06:30:00Z' },
    panels,
    totalPrice: 0,
    discount: 0,
    invoice: null,
  }).map(({ specimen, tests }) => [specimen, tests]);

it('prints one sticker per tube', () => {
  expect(stickersFor(panel('Glucose', 'Fasting: grey top', 'After a meal: grey top'), panel('Lipid', 'Serum'), panel('Liver', 'Serum'))).toEqual([
    ['Fasting: grey top', 'Glucose'],
    ['After a meal: grey top', 'Glucose'],
    ['Serum', 'Lipid, Liver'],
  ]);
});

it('still prints a sticker when the lab has not set the sample', () => {
  expect(stickersFor(panel('ESR'))).toEqual([['Sample not set', 'ESR']]);
});
