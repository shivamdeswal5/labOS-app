/** Every query key of the billing area. Invalidate through these, never with hand-typed arrays. */
export const billingQueryKeys = {
  /** Prefix: invalidating it refreshes invoices, expenses and the totals. */
  all: ['billing'] as const,
  invoices: () => [...billingQueryKeys.all, 'invoices'] as const,
  expenses: () => [...billingQueryKeys.all, 'expenses'] as const,
  financialSummary: (startDate: string) => [...billingQueryKeys.all, 'financial-summary', { startDate }] as const,
};
