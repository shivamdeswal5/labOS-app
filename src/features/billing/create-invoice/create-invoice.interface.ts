export interface CreateInvoiceItem {
  description: string;
  unitPrice: number;
  quantity?: number;
}

export interface CreateInvoiceRequest {
  patientId: string;
  reportId?: string;
  discount?: number;
  items: CreateInvoiceItem[];
  notes?: string;
}
