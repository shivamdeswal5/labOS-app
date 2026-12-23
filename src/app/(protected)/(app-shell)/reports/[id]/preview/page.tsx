'use client';

import { use } from 'react';
import { PageContainer } from '@/components/layout/page-container';
import { RoleGate } from '@/components/shared/role-gate';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { ReportPreview } from './_components/report-preview';

interface ReportPreviewPageProps {
  params: Promise<{ id: string }>;
}

export default function ReportPreviewPage({ params }: ReportPreviewPageProps) {
  const { id } = use(params);
  return (
    <PageContainer variant="contained">
      <RoleGate allowedRoles={ROUTE_PERMISSIONS['/accessions']} showDeniedView>
        <ReportPreview reportId={id} />
      </RoleGate>
    </PageContainer>
  );
}
