import type { Invoice } from '@/features/billing/billing.interface';
import type { Patient } from '@/features/patients/patients.interface';
import type { TestPanel } from '@/features/reports/reports.interface';

/** What was just registered, as the backend returned it. */
export interface RegisteredSample {
  reportId: string;
  reportNumber: string;
  registeredAt: string;
  patient: Patient;
  panels: TestPanel[];
  totalPrice: number;
  discount: number;
  invoice: Invoice | null;
}

export interface SampleSuccessModalProps {
  isOpen: boolean;
  onClose: () => void;
  sample: RegisteredSample;
  onRegisterNext: () => void;
}
