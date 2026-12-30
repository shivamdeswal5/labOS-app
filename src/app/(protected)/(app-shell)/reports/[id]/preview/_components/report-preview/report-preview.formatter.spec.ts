import { expect, it } from 'vitest';
import { wayBackFrom } from './report-preview.formatter';

it('goes back to where the person came from, and to Today from anywhere else', () => {
  expect(wayBackFrom('patients', { patientId: 'p-1' }).href).toBe('/patients?patient=p-1');
  for (const from of [null, 'somewhere', 'constructor']) expect(wayBackFrom(from).href).toBe('/');
});
