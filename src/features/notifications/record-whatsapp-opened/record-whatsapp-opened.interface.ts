/** Staff opened WhatsApp with this message ready. Recording it sends nothing. */
export interface RecordWhatsAppOpenedRequest {
  reportId: string;
  destination: string;
  message: string;
}
