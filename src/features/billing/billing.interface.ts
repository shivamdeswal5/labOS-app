export type InvoicePaymentStatus = 'PAID' | 'UNPAID' | 'PARTIALLY_PAID' | 'REFUNDED';

export type PaymentMethod = 'CASH' | 'UPI' | 'CARD' | 'NET_BANKING' | 'OTHER';

export type ExpenseCategory =
  | 'REAGENTS'
  | 'CONSUMABLES'
  | 'EQUIPMENT'
  | 'RENT'
  | 'UTILITIES'
  | 'SALARIES'
  | 'MAINTENANCE'
  | 'OTHER';

export interface InvoiceItem {
  id: string;
  invoiceId?: string;
  description: string;
  unitPrice: number;
  quantity: number;
  total: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  patientId: string;
  /** Null only when the patient record no longer exists. */
  patientName: string | null;
  patientMrn: string | null;
  patientPhone?: string | null;
  reportId?: string | null;
  testsBilled: string;
  subtotal: number;
  discount: number;
  totalAmount: number;
  paidAmount: number;
  paymentStatus: InvoicePaymentStatus;
  paymentMethod: PaymentMethod | null;
  paidAt?: string | null;
  notes?: string | null;
  createdAt: string;
  items: InvoiceItem[];
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  expenseDate: string;
  paymentMethod: PaymentMethod;
  vendor: string | null;
  vendorInvoiceNumber?: string | null;
  notes?: string | null;
  createdAt: string;
}
