'use client';

import { use } from 'react';
import { notFound } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { PageHeader, QueryErrorState } from '@/components/shared';
import { isNotFound } from '@/config/api-error';
import { useGetReport } from '@/features/reports/get-report/use-get-report';
import { ResultEntryWorkspace } from './_components/result-entry-workspace';

interface ResultEntryPageProps {
  params: Promise<{ id: string }>;
}

export default function ResultEntryPage({ params }: ResultEntryPageProps) {
  const { id: reportId } = use(params);
  const { data: report, isLoading, error, refetch, isFetching } = useGetReport(reportId);
  if (isNotFound(error)) notFound();

  return (
    <PageContainer variant="full-bleed">
      <div className="flex flex-col gap-4 pb-12">
        <PageHeader
          title="Enter results"
          subtitle={report?.reportNumber}
          back={{ label: 'Today', href: '/' }}
        />
        {isLoading && (
          <div className="flex items-center justify-center p-16 gap-3 bg-card rounded-xl border border-border text-sm text-muted-foreground">
            <Loader2 className="w-5 h-5 text-primary animate-spin" />
            Loading the report…
          </div>
        )}
        {error && !report && (
          <QueryErrorState title="The report could not be loaded" error={error} onRetry={refetch} isRetrying={isFetching} />
        )}
        {report && <ResultEntryWorkspace key={report.id} report={report} />}
      </div>
    </PageContainer>
  );
}
