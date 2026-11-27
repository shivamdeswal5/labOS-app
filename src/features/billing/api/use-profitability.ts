'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api-client';
import type {
  TestProfitabilityMetric,
  DiagnosticPnLStatement,
  ProfitabilitySummaryStats,
} from '../types';

export const TEST_PROFITABILITY_QUERY_KEY = ['billing', 'profitability', 'unit-margins'] as const;
export const PNL_STATEMENT_QUERY_KEY = ['billing', 'profitability', 'pnl-statement'] as const;

export function createEmptyPnLStatement(): DiagnosticPnLStatement {
  const periodLabel = new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
  return {
    reportingPeriod: periodLabel,
    revenue: {
      grossPatientBilled: 0,
      discountsConcessions: 0,
      netRealizedRevenue: 0,
    },
    cogs: {
      reagentsAndKits: 0,
      collectionConsumables: 0,
      outsourcedReferenceLabFees: 0,
      doctorReferralCommissions: 0,
      totalDirectCOGS: 0,
      grossDiagnosticMargin: 0,
      grossMarginPercentage: 0,
    },
    opex: {
      technicianSalaries: 0,
      facilityRent: 0,
      powerAndUtilities: 0,
      analyzerAMCAndMaintenance: 0,
      bioMedicalWasteManagement: 0,
      softwareAndLogistics: 0,
      totalOperatingOverhead: 0,
    },
    netOperatingIncome: 0,
    netMarginPercentage: 0,
  };
}

export function useTestProfitability() {
  return useQuery<TestProfitabilityMetric[]>({
    queryKey: TEST_PROFITABILITY_QUERY_KEY,
    queryFn: async () => {
      // Test-level reagent cost tracking is a Phase 2 capability; never fabricate demo margins.
      return [];
    },
    staleTime: 60 * 1000,
  });
}

export function useDiagnosticPnL() {
  return useQuery<DiagnosticPnLStatement>({
    queryKey: PNL_STATEMENT_QUERY_KEY,
    queryFn: async () => {
      const base = createEmptyPnLStatement();
      try {
        const liveSummary = await api.get<{
          totalRevenue?: number;
          totalPaid?: number;
          totalExpenses?: number;
          expensesByCategory?: Record<string, number>;
        }>('/billing/financial-summary');

        if (!liveSummary) {
          return base;
        }

        const gross = Number(liveSummary.totalRevenue) || 0;
        const netRev = Number(liveSummary.totalPaid) || 0;
        const expenses = Number(liveSummary.totalExpenses) || 0;
        const discounts = Math.max(0, gross - netRev);
        const byCategory = liveSummary.expensesByCategory || {};

        const reagentsAndKits = Number(byCategory.REAGENTS) || 0;
        const collectionConsumables = Number(byCategory.CONSUMABLES) || 0;
        const totalDirectCOGS = reagentsAndKits + collectionConsumables;
        const grossMargin = Math.max(0, netRev - totalDirectCOGS);
        const grossMarginPercentage =
          netRev > 0 ? Math.round((grossMargin / netRev) * 1000) / 10 : 0;

        const technicianSalaries = Number(byCategory.SALARIES) || 0;
        const facilityRent = Number(byCategory.RENT) || 0;
        const powerAndUtilities = Number(byCategory.UTILITIES) || 0;
        const analyzerAMCAndMaintenance =
          (Number(byCategory.EQUIPMENT) || 0) + (Number(byCategory.MAINTENANCE) || 0);
        const softwareAndLogistics = Number(byCategory.OTHER) || 0;
        const totalOpex = Math.max(
          expenses - totalDirectCOGS,
          technicianSalaries +
            facilityRent +
            powerAndUtilities +
            analyzerAMCAndMaintenance +
            softwareAndLogistics,
        );

        const netOperatingIncome = netRev - expenses;
        const netMarginPercentage =
          netRev > 0 ? Math.round((netOperatingIncome / netRev) * 1000) / 10 : 0;

        return {
          reportingPeriod: base.reportingPeriod,
          revenue: {
            grossPatientBilled: gross,
            discountsConcessions: discounts,
            netRealizedRevenue: netRev,
          },
          cogs: {
            reagentsAndKits,
            collectionConsumables,
            outsourcedReferenceLabFees: 0,
            doctorReferralCommissions: 0,
            totalDirectCOGS,
            grossDiagnosticMargin: grossMargin,
            grossMarginPercentage,
          },
          opex: {
            technicianSalaries,
            facilityRent,
            powerAndUtilities,
            analyzerAMCAndMaintenance,
            bioMedicalWasteManagement: 0,
            softwareAndLogistics,
            totalOperatingOverhead: totalOpex,
          },
          netOperatingIncome,
          netMarginPercentage,
        };
      } catch {
        return base;
      }
    },
    staleTime: 30 * 1000,
  });
}

export function useProfitabilitySummary(): ProfitabilitySummaryStats {
  const { data: pnl } = useDiagnosticPnL();
  const resolved = pnl ?? createEmptyPnLStatement();

  return {
    netRevenueMTD: resolved.revenue.netRealizedRevenue,
    totalDirectCostMTD: resolved.cogs.totalDirectCOGS,
    grossMarginPercentage: resolved.cogs.grossMarginPercentage,
    netOperatingProfitMTD: resolved.netOperatingIncome,
    inHouseMarginAvg: 0,
    outsourcedMarginAvg: 0,
    topPerformingTest: 'Pending Phase 2 Costing',
  };
}
