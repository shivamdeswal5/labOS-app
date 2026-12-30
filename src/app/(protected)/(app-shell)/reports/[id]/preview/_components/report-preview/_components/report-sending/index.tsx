'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Download, FilePen, Printer } from 'lucide-react';
import { RecordFoot } from '@/components/layout/split-page';
import { FormError } from '@/components/form/form-error';
import { SendWhatsAppModal } from '@/components/shared/send-whatsapp-modal';
import { Button } from '@/components/ui/button';
import { WhatsAppIcon } from '@/components/ui/whatsapp-icon';
import { useLatestReportNotification } from '@/features/notifications/list-notifications/use-list-notifications';
import type { ReportWithDetails } from '@/features/reports/reports.interface';
import { useReportPdf } from './use-report-pdf';
import { describeLatestMessage } from './report-sending.formatter';
import { canSendToPatient, rulesFor } from '@/lib/report-status';
import { cn } from '@/lib/utils';
import { SideSection } from '@/components/layout/side-section';

interface ReportSendingProps {
  report: ReportWithDetails;
  /** False until the lab's letterhead is loaded: without it the paper would be incomplete. */
  isPrintable: boolean;
}

/** Send, print, download, and what became of the last message. */
export function ReportSending({ report, isPrintable }: ReportSendingProps) {
  const { data: latestMessage, isSuccess } = useLatestReportNotification(report.id);
  const pdf = useReportPdf(report);
  const status = describeLatestMessage(latestMessage);

  return (
    <SideSection aria-label="Send and print" className="space-y-2.5">
      <SendButton report={report} isAgain={Boolean(latestMessage)} className="hidden w-full sm:inline-flex" />
      <Button type="button" variant="outline" onClick={() => window.print()} disabled={!isPrintable} className="hidden w-full sm:inline-flex">
        <Printer className="size-4.5" />
        Print
      </Button>
      <Button type="button" variant="outline" onClick={pdf.download} disabled={pdf.isDownloading} className="w-full">
        <Download className="size-4.5" />
        {pdf.isDownloading ? 'Preparing the PDF…' : 'Download PDF'}
      </Button>
      {rulesFor(report).canEditResults && (
        <Button asChild variant="outline" className="w-full">
          <Link href={`/reports/${report.id}/entry`}>
            <FilePen className="size-4.5" />
            Edit results
          </Link>
        </Button>
      )}
      <FormError title="The PDF was not downloaded" error={pdf.error} />
      {!rulesFor(report).isSigned && <p className="text-muted-foreground">It can be sent to the patient after it is signed.</p>}
      {rulesFor(report).isSigned && isSuccess && (
        <p role="status" className={cn(status.isDone ? 'font-semibold text-signed' : status.isFailed ? 'font-semibold text-destructive' : 'text-muted-foreground')}>
          {status.text}
        </p>
      )}
    </SideSection>
  );
}

/** Phone only: the two things done with a finished report, within reach of a thumb. */
export function ReportFoot({ report, isPrintable }: ReportSendingProps) {
  return (
    <div className="contents print:hidden">
      <RecordFoot>
        <Button type="button" variant="outline" onClick={() => window.print()} disabled={!isPrintable} aria-label="Print" className="max-w-14 px-0">
          <Printer className="size-5" />
        </Button>
        <SendButton report={report} />
      </RecordFoot>
    </div>
  );
}

function SendButton({ report, isAgain, className }: { report: ReportWithDetails; isAgain?: boolean; className?: string }) {
  const [isSending, setIsSending] = useState(false);
  return (
    <>
      <Button type="button" onClick={() => setIsSending(true)} disabled={!canSendToPatient(report)} className={className}>
        <WhatsAppIcon className="size-5" />
        {isAgain ? 'Send again' : 'Send on WhatsApp'}
      </Button>
      {isSending && <SendWhatsAppModal report={report} onClose={() => setIsSending(false)} />}
    </>
  );
}
