'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { ClipboardList, FilePlus2 } from 'lucide-react';
import { PageContainer } from '@/components/layout/page-container';
import { PageHeader } from '@/components/shared';
import { RoleGate } from '@/components/shared/role-gate';
import { SendWhatsAppModal } from '@/components/shared/send-whatsapp-modal';
import type { SendableReport } from '@/components/shared/send-whatsapp-modal/send-whatsapp-modal.interface';
import { Button } from '@/components/ui/button';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import { useURLState } from '@/hooks/use-url-state';
import { ROUTE_PERMISSIONS } from '@/lib/access-control';
import { MessagesTab } from './_components/messages-tab';
import { Worklist } from './_components/worklist';

const TABS = [
  { value: 'worklist', label: 'Samples', icon: ClipboardList },
  { value: 'messages', label: 'Messages', icon: WhatsAppIcon },
] as const;

function Accessions() {
  const { getParam, setParams } = useURLState();
  const activeTab = getParam('tab') === 'messages' ? 'messages' : 'worklist';
  const [reportToSend, setReportToSend] = useState<SendableReport | null>(null);

  return (
    <div className="flex flex-col gap-5 pb-16">
      <PageHeader
        title="Samples"
        subtitle="Every registered sample: enter results, sign, print and send"
        icon={<ClipboardList className="w-4 h-4" />}
        breadcrumbs={[{ label: 'Samples' }]}
        actions={
          <RoleGate permission="REPORTS:CREATE">
            <Button asChild size="sm" className="h-9 gap-1.5">
              <Link href="/reports/new">
                <FilePlus2 className="w-4 h-4" />
                New sample
              </Link>
            </Button>
          </RoleGate>
        }
      />

      <SegmentedTabs
        label="Samples and messages"
        tabs={TABS}
        value={activeTab}
        onChange={(tab) => setParams({ tab: tab === 'worklist' ? null : tab, page: null })}
      />

      {activeTab === 'worklist' ? <Worklist onOpenWhatsApp={setReportToSend} /> : <MessagesTab onSendAgain={setReportToSend} />}

      {reportToSend && <SendWhatsAppModal onClose={() => setReportToSend(null)} report={reportToSend} />}
    </div>
  );
}

export default function AccessionsPage() {
  return (
    <PageContainer variant="full-bleed">
      <RoleGate allowedRoles={ROUTE_PERMISSIONS['/accessions']} showDeniedView>
        <Suspense>
          <Accessions />
        </Suspense>
      </RoleGate>
    </PageContainer>
  );
}
