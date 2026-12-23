export interface CreateCollectionRequest {
  patientId?: string;
  patientName: string;
  patientPhone: string;
  patientAge?: string;
  patientSex?: 'MALE' | 'FEMALE' | 'OTHER' | 'UNSPECIFIED';
  address: string;
  preferredDate: string;
  timeSlot: string;
  isFastingRequired?: boolean;
  testNames?: string[];
  specialInstructions?: string;
  assignedPhlebotomistId?: string;
  assignedPhlebotomistName?: string;
}
