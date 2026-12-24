'use client';

import { Suspense, useState } from 'react';
import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/shared';
import { RoleGate } from '@/components/shared/role-gate';
import { SendWhatsAppModal } from '@/components/shared/send-whatsapp-modal';
import type { SendableReport } from '@/components/shared/send-whatsapp-modal/send-whatsapp-modal.interface';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { MessageLog } from './_components/message-log';

export default function MessagesPage() {
  const [reportToSend, setReportToSend] = useState<SendableReport | null>(null);

  return (
    <PageContainer variant="full-bleed">
      <RoleGate allowedRoles={ROUTE_PERMISSIONS['/messages']} showDeniedView>
        <div className="space-y-5">
          <PageHeader title="Messages sent" subtitle="Reports sent to patients and doctors" />
          <Suspense>
            <MessageLog onSendAgain={setReportToSend} />
          </Suspense>
        </div>
        {reportToSend && <SendWhatsAppModal onClose={() => setReportToSend(null)} report={reportToSend} />}
      </RoleGate>
    </PageContainer>
  );
}
