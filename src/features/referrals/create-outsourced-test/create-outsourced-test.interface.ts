export interface CreateOutsourcedTestRequest {
  reportId: string;
  testName: string;
  referenceLabName: string;
  cost?: number;
  notes?: string;
  courierName?: string;
  courierTrackingNumber?: string;
}
