export interface SimulatePaymentRequest {
  orderId: string;
  action: 'SUCCESS' | 'DECLINE' | 'TIMEOUT';
}
