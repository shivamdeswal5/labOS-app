'use client';

import { use } from 'react';
import { notFound } from 'next/navigation';
import { PageHero } from '@/components/layout/page-hero';
import { WorkSheet } from '@/components/layout/work-sheet';
import { QueryErrorState } from '@/components/shared';
import { RoleGate } from '@/components/shared/role-gate';
import { isNotFound } from '@/config/api-error';
import { useGetReport } from '@/features/reports/get-report/use-get-report';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { ResultEntrySkeleton } from './_components/result-entry-skeleton';
import { ResultEntryWorkspace } from './_components/result-entry-workspace';

interface ResultEntryPageProps {
  params: Promise<{ id: string }>;
}

export default function ResultEntryPage({ params }: ResultEntryPageProps) {
  const { id: reportId } = use(params);
  return (
    <RoleGate allowedRoles={ROUTE_PERMISSIONS['/']} showDeniedView>
      <ResultEntry reportId={reportId} />
    </RoleGate>
  );
}

function ResultEntry({ reportId }: { reportId: string }) {
  const { data: report, error, refetch, isFetching } = useGetReport(reportId);
  if (isNotFound(error)) notFound();
  if (report) return <ResultEntryWorkspace key={report.id} report={report} />;
  if (!error) return <ResultEntrySkeleton onRetry={refetch} />;

  return (
    <>
      <PageHero>
        <h1 className="text-[36px] leading-tight font-medium tracking-tight">Enter results</h1>
      </PageHero>
      <WorkSheet className="p-4 sm:p-6">
        <QueryErrorState title="The report could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
      </WorkSheet>
    </>
  );
}
