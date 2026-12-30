'use client';

import { Suspense, use } from 'react';
import { RoleGate } from '@/components/shared/role-gate';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { ReportPreview } from './_components/report-preview';
import { ReportPreviewSkeleton } from './_components/report-preview/report-preview-skeleton';

interface ReportPreviewPageProps {
  params: Promise<{ id: string }>;
}

export default function ReportPreviewPage({ params }: ReportPreviewPageProps) {
  const { id } = use(params);
  return (
    <RoleGate allowedRoles={ROUTE_PERMISSIONS['/']} showDeniedView>
      <Suspense fallback={<ReportPreviewSkeleton />}>
        <ReportPreview reportId={id} />
      </Suspense>
    </RoleGate>
  );
}
