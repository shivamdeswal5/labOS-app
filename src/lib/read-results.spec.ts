import { expect, it } from 'vitest';
import type { PrintedPanel } from '@/features/reports/reports.interface';
import { groupResults, readResults } from './read-results';

const parameter = (id: string, normalRange: object | null) => ({ id, name: id, unit: 'u', normalRange });
const panel = {
  sections: [{ parameters: [
    parameter('potassium', { type: 'numeric', min: 3.5, max: 5.1, panicHigh: 6.5 }),
    parameter('sodium', { type: 'numeric', min: 135, max: 145 }),
    parameter('urea', { type: 'numeric', min: 15, max: 40 }),
    parameter('comment', null),
    parameter('left empty', { type: 'numeric', min: 1, max: 2 }),
  ] }],
} as unknown as PrintedPanel;

it('counts every entered result once, and never calls an unchecked one normal', () => {
  const values = [['potassium', '7.1'], ['sodium', '130'], ['urea', '20'], ['comment', 'clear']].map(([parameterId, value]) => ({ parameterId, value }));
  const { critical, outside, normal, notChecked, empty } = groupResults(readResults({ reportPanels: [{ panel }], values }));
  expect([critical, outside, normal, notChecked, empty].map((group) => group.map(({ id }) => id))).toEqual([['potassium'], ['sodium'], ['urea'], ['comment'], ['left empty']]);
});
