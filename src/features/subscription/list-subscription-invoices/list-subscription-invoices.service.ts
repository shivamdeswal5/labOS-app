import { api } from '@/config/api-client';
import type { TenantInvoice } from './list-subscription-invoices.interface';

/** What the lab paid Pathiq. */
export const listSubscriptionInvoices = (): Promise<TenantInvoice[]> => api.get<TenantInvoice[]>('/billing/invoices');
