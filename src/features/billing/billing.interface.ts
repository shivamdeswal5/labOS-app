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
  | 'TRAVEL'
  | 'OTHER';

export interface InvoiceItem {
  id: string;
  invoiceId?: string;
  description: string;
  unitPrice: number;
  quantity: number;
  total: number;
}

/** Money received for a bill, or given back when the amount is negative. A bill paid in parts has several. */
export interface InvoicePayment {
  id: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paidAt: string;
  /** For example the UPI reference number, or why money was given back. */
  note: string | null;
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
  reportNumber?: string | null;
  isReportSigned?: boolean;
  testsBilled: string;
  subtotal: number;
  discount: number;
  totalAmount: number;
  paidAmount: number;
  paymentStatus: InvoicePaymentStatus;
  notes?: string | null;
  createdAt: string;
  items: InvoiceItem[];
  /** Oldest first: an advance, then the rest. */
  payments: InvoicePayment[];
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
