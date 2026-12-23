export interface SubmitOfflinePaymentRequest {
  orderId: string;
  utrNumber: string;
  bankName?: string;
  notes?: string;
}
