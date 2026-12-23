import { z } from 'zod';
import { todayInIndia } from '@/lib/formatters';
import { INDIAN_MOBILE_MESSAGE, toIndianMobile } from '@/lib/phone';
import type { Patient } from '@/features/patients/patients.interface';

export const newReportSchema = z
  .object({
    /** A patient already on record. Their saved details are used, so the detail fields below are ignored. */
    existingPatient: z.custom<Patient>().nullable(),
    name: z.string().trim().max(100, 'Name is too long'),
    age: z.string().trim(),
    /** Optional. When given, the typed age is not used. */
    dateOfBirth: z.string(),
    ageUnit: z.enum(['YRS', 'MOS', 'DAYS']),
    sex: z.enum(['MALE', 'FEMALE', 'OTHER']),
    phone: z.string().trim(),
    refByDoctorId: z.string(),
    remarks: z.string().trim().max(500, 'Notes cannot be longer than 500 characters'),
    panelIds: z.array(z.string()).min(1, 'Select at least one test'),
    discount: z.number().min(0, 'Discount cannot be negative').optional(),
    paymentMode: z.enum(['PAID', 'PAY_LATER']),
    paymentMethod: z.enum(['UPI', 'CASH', 'CARD']),
  })
  .superRefine((values, context) => {
    if (values.existingPatient) return;
    const report = (path: 'name' | 'age' | 'dateOfBirth' | 'phone', message: string) =>
      context.addIssue({ code: 'custom', path: [path], message });

    if (values.name.length < 2) report('name', 'Enter the patient’s name');
    if (values.dateOfBirth) {
      if (values.dateOfBirth > todayInIndia()) report('dateOfBirth', 'This date is in the future');
    } else if (!/^\d{1,3}$/.test(values.age) || Number(values.age) > (values.ageUnit === 'YRS' ? 130 : 999)) {
      report('age', 'Enter the age');
    } else if (Number(values.age) === 0 && values.ageUnit !== 'DAYS') {
      report('age', 'Enter it in months or days');
    }
    if (values.phone && !toIndianMobile(values.phone)) report('phone', INDIAN_MOBILE_MESSAGE);
  });

export type NewReportValues = z.infer<typeof newReportSchema>;
