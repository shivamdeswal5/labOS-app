'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type {
  Invoice,
  Expense,
  FinancialSummary,
  CreateInvoiceDto,
  RecordPaymentDto,
  CreateExpenseDto,
  InvoiceFilter,
  ExpenseFilter,
} from '../types';

export const INVOICES_QUERY_KEY = (filter?: InvoiceFilter) => ['billing', 'invoices', filter] as const;
export const EXPENSES_QUERY_KEY = (filter?: ExpenseFilter) => ['billing', 'expenses', filter] as const;
export const FINANCIAL_SUMMARY_QUERY_KEY = ['billing', 'financial-summary'] as const;

export function useInvoices(filter?: InvoiceFilter) {
  return useQuery<Invoice[]>({
    queryKey: INVOICES_QUERY_KEY(filter),
    queryFn: async () => {
      try {
        const queryParams = new URLSearchParams();
        if (filter?.status && filter.status !== 'ALL') {
          queryParams.append('status', filter.status === 'PAID' ? 'PAID' : 'UNPAID');
        }
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
        const data = await api.get<Invoice[]>(`/invoices${queryString}`);

        if (Array.isArray(data)) {
          return filterInvoices(data, filter);
        }

        return [];
      } catch (err) {
        console.warn('[useInvoices] Failed to fetch /invoices:', err);
        return [];
      }
    },
    staleTime: 30 * 1000,
  });
}

function filterInvoices(invoices: Invoice[], filter?: InvoiceFilter): Invoice[] {
  let result = [...invoices];

  if (filter?.status && filter.status !== 'ALL') {
    if (filter.status === 'PAID') {
      result = result.filter((inv) => inv.paymentStatus === 'PAID');
    } else if (filter.status === 'PENDING') {
      result = result.filter((inv) => inv.paymentStatus === 'UNPAID' || inv.paymentStatus === 'PARTIALLY_PAID');
    }
  }

  if (filter?.paymentMethod && filter.paymentMethod !== 'ALL') {
    result = result.filter((inv) => inv.paymentMethod === filter.paymentMethod);
  }

  if (filter?.search && filter.search.trim()) {
    const q = filter.search.toLowerCase().trim();
    result = result.filter(
      (inv) =>
        inv.invoiceNumber.toLowerCase().includes(q) ||
        inv.patientName.toLowerCase().includes(q) ||
        inv.patientMrn.toLowerCase().includes(q) ||
        inv.testsBilled.toLowerCase().includes(q) ||
        (inv.patientPhone && inv.patientPhone.includes(q)),
    );
  }

  return result;
}

export function useExpenses(filter?: ExpenseFilter) {
  return useQuery<Expense[]>({
    queryKey: EXPENSES_QUERY_KEY(filter),
    queryFn: async () => {
      try {
        const queryParams = new URLSearchParams();
        if (filter?.category && filter.category !== 'ALL') {
          queryParams.append('category', filter.category);
        }
        const queryString = queryParams.toString() ? `?${queryParams.toString()}` : '';
        const data = await api.get<Expense[]>(`/expenses${queryString}`);

        if (Array.isArray(data)) {
          return filterExpenses(data, filter);
        }

        return [];
      } catch (err) {
        console.warn('[useExpenses] Failed to fetch /expenses:', err);
        return [];
      }
    },
    staleTime: 30 * 1000,
  });
}

function filterExpenses(expenses: Expense[], filter?: ExpenseFilter): Expense[] {
  let result = [...expenses];

  if (filter?.category && filter.category !== 'ALL') {
    result = result.filter((exp) => exp.category === filter.category);
  }

  if (filter?.search && filter.search.trim()) {
    const q = filter.search.toLowerCase().trim();
    result = result.filter(
      (exp) =>
        exp.expenseNumber.toLowerCase().includes(q) ||
        exp.title.toLowerCase().includes(q) ||
        (exp.vendor && exp.vendor.toLowerCase().includes(q)),
    );
  }

  return result;
}

const EMPTY_FINANCIAL_SUMMARY: FinancialSummary = {
  totalRevenue: 0,
  totalPaid: 0,
  totalPending: 0,
  totalExpenses: 0,
  netMargin: 0,
  marginPercentage: 0,
  invoicesCount: 0,
  expensesCount: 0,
  realizedPercentage: 0,
  collectionsByMethod: {},
  expensesByCategory: {},
};

export function useFinancialSummary() {
  return useQuery<FinancialSummary>({
    queryKey: FINANCIAL_SUMMARY_QUERY_KEY,
    queryFn: async () => {
      try {
        const data = await api.get<Partial<FinancialSummary>>('/billing/financial-summary');
        if (data && typeof data.totalRevenue === 'number') {
          return {
            ...EMPTY_FINANCIAL_SUMMARY,
            ...data,
          };
        }
        return EMPTY_FINANCIAL_SUMMARY;
      } catch {
        return EMPTY_FINANCIAL_SUMMARY;
      }
    },
    staleTime: 60 * 1000,
  });
}

export function useCreateInvoice() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateInvoiceDto) => {
      return api.post<Invoice>('/invoices', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing'] });
    },
  });
}

export function useRecordPayment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ invoiceId, payload }: { invoiceId: string; payload: RecordPaymentDto }) => {
      return api.post<Invoice>(`/invoices/${invoiceId}/payments`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing'] });
    },
  });
}

export function useCreateExpense() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: CreateExpenseDto) => {
      return api.post<Expense>('/expenses', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['billing'] });
    },
  });
}
