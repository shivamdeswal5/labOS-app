import { describe, expect, it } from 'vitest';
import { toCreateReportRequest, toFormValues } from './new-report-form.formatter';
import { newReportSchema } from './new-report-form.schema';

const bill = { discount: 0, netTotal: 500 };
const billingOf = (changes: object) => toCreateReportRequest({ ...toFormValues(), ...changes }, 'p-1', bill).billing;

it('does not guess the sex of a new patient, because normal ranges depend on it', () => {
  const values = { ...toFormValues(), name: 'Asha', age: '30', panelIds: ['cbc'] };
  expect(newReportSchema.safeParse(values).error?.issues.map(({ path }) => path[0])).toEqual(['sex']);
});

describe('payment of a new sample', () => {
  it('is after the report, unless someone chooses otherwise', () => {
    expect(billingOf({})).toMatchObject({ paymentStatus: 'UNPAID', paidAmount: 0, paymentMethod: undefined });
  });

  it('sends an advance as part paid, with how it was paid', () => {
    expect(billingOf({ paymentMode: 'ADVANCE', advance: 200, paymentMethod: 'UPI' })).toMatchObject({
      paymentStatus: 'PARTIALLY_PAID',
      paidAmount: 200,
      paymentMethod: 'UPI',
    });
  });

  it('never takes more than the bill', () => {
    expect(billingOf({ paymentMode: 'ADVANCE', advance: 900 })).toMatchObject({ paymentStatus: 'PAID', paidAmount: 500 });
    expect(billingOf({ paymentMode: 'FULL' })).toMatchObject({ paymentStatus: 'PAID', paidAmount: 500 });
  });

  it('asks for the amount of an advance', () => {
    const values = { ...toFormValues(), name: 'Asha', age: '30', sex: 'FEMALE', panelIds: ['cbc'], paymentMode: 'ADVANCE' };
    expect(newReportSchema.safeParse(values).error?.issues.map(({ message }) => message)).toEqual(['Type the advance']);
    expect(newReportSchema.safeParse({ ...values, advance: 100 }).success).toBe(true);
  });
});
