import type { PaymentMethod } from '@/features/billing/billing.interface';

export interface TakenSample {
  specimen: string;
  /** The label number on the tube. */
  barcode: string;
}

/** The next step of a visit, with what is known at that step. */
export type UpdateCollectionStatusRequest =
  | { status: 'IN_TRANSIT' }
  | {
      status: 'SAMPLE_COLLECTED';
      samples: TakenSample[];
      /** Asked when the visit needs fasting. */
      isFastingConfirmed?: boolean;
      advanceAmount?: number;
      advanceMethod?: PaymentMethod;
    }
  | { status: 'DELIVERED_TO_LAB'; missingSampleIds: string[] };
