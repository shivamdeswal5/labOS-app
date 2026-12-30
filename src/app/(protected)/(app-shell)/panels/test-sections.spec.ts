import { describe, expect, it } from 'vitest';
import type { MasterParameter, MasterSection } from '@/features/panels/panels.interface';
import { withoutResult, withResult, withResultMovedUp, type ResultRequest } from './test-sections';

const parameter = (id: string): MasterParameter => ({ id, name: id, nameLocal: null, unit: null, inputType: 'NUMBER', options: null, method: null, normalRange: null, referenceText: '', sortOrder: 1 });
const sections: MasterSection[] = [
  { id: 's-1', name: 'Red cells', sortOrder: 1, parameters: [parameter('hb'), parameter('rbc')] },
  { id: 's-2', name: 'ESR', sortOrder: 2, parameters: [parameter('esr')] },
];
const result = (id: string | undefined, name: string): ResultRequest => ({ ...parameter('x'), id, name });
const shape = (request: ReturnType<typeof withResult>) => request.map(({ id, name, parameters }) => [id, name, parameters.map((row) => `${row.id ?? 'new'}:${row.name}:${row.sortOrder}`)]);

describe('changing one result of a test', () => {
  it('keeps its place and every other result', () => {
    expect(shape(withResult({ sections }, result('hb', 'Haemoglobin'), 'Red cells'))).toEqual([
      ['s-1', 'Red cells', ['hb:Haemoglobin:1', 'rbc:rbc:2']],
      ['s-2', 'ESR', ['esr:esr:1']],
    ]);
  });

  it('moves it to another heading, keeps its id, and drops a heading left empty', () => {
    expect(shape(withResult({ sections }, result('esr', 'ESR'), 'Red cells'))).toEqual([['s-1', 'Red cells', ['hb:hb:1', 'rbc:rbc:2', 'esr:ESR:3']]]);
  });

  it('adds a new one, under a new heading when needed', () => {
    expect(shape(withResult({ sections }, result(undefined, 'Platelets'), 'Platelets')).at(-1)).toEqual([undefined, 'Platelets', ['new:Platelets:1']]);
    expect(shape(withResult({ sections: [] }, result(undefined, 'TSH'), 'Results'))).toEqual([[undefined, 'Results', ['new:TSH:1']]]);
  });

  it('removes one and moves one up', () => {
    expect(shape(withoutResult({ sections }, 'esr'))).toEqual([['s-1', 'Red cells', ['hb:hb:1', 'rbc:rbc:2']]]);
    expect(shape(withResultMovedUp({ sections }, 'rbc'))[0]).toEqual(['s-1', 'Red cells', ['rbc:rbc:1', 'hb:hb:2']]);
  });
});
