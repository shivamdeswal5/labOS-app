import type { Ref } from 'react';
import { DEFAULT_ACCENT_COLOR, ReportLetterhead } from '@/components/shared/report-letterhead';
import type { Invoice } from '@/features/billing/billing.interface';
import type { LabProfile } from '@/features/labs/labs.interface';
import { amountDueOf } from '@/lib/amount-due';
import { toBillLines } from '@/lib/bill-lines';
import { PAYMENT_METHOD_LABELS } from '@/lib/billing-labels';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { formatPhone } from '@/lib/phone';
import { cn } from '@/lib/utils';
import type { BillPaperSize } from '../../bill-paper.constants';

/** Service accounting code for medical laboratory services, which are exempt from GST. */
const SAC_CODE = '999316';

const SHEET_CLASSES: Record<BillPaperSize, string> = {
  A4: 'max-w-[700px] sm:min-h-[930px] p-6 sm:p-11 text-[15px] print:min-h-0 print:p-[14mm]',
  A5: 'max-w-[520px] sm:min-h-[700px] p-5 sm:p-8 text-sm print:min-h-0 print:p-[10mm]',
  ROLL: 'w-[80mm] p-[4mm] text-[13px]',
};

interface BillSheetProps {
  invoice: Invoice;
  lab: LabProfile | undefined;
  size: BillPaperSize;
  ref?: Ref<HTMLDivElement>;
}

/** The bill as the patient gets it on paper. It states only what is recorded, and is a receipt once nothing is owed. */
export function BillSheet({ invoice, lab, size, ref }: BillSheetProps) {
  const isRoll = size === 'ROLL';
  const { invoiceNumber, createdAt, patientName, patientPhone, patientMrn, payments, notes } = invoice;
  const due = amountDueOf(invoice);
  const paymentLines = payments.map(({ id, amount, paymentMethod, paidAt, note }) => ({
    key: id,
    label: `${amount < 0 ? 'Given back' : 'Paid'}, ${PAYMENT_METHOD_LABELS[paymentMethod]}, ${formatDate(paidAt)}${note ? `. ${note}` : ''}`,
    amount: Math.abs(amount),
    isTotal: false,
  }));

  return (
    <div
      ref={ref}
      className={cn('mx-auto flex w-full flex-col gap-5 rounded-sm bg-white text-zinc-900 shadow-sheet print:max-w-none print:rounded-none print:shadow-none', SHEET_CLASSES[size])}
    >
      {isRoll ? (
        <div className="border-b-2 pb-3" style={{ borderColor: lab?.accentColor || DEFAULT_ACCENT_COLOR }}>
          <p className="text-base font-bold">{lab?.name}</p>
          <p>{lab?.address}</p>
          <p>{lab?.phoneNumbers.join(', ')}</p>
        </div>
      ) : (
        <ReportLetterhead lab={lab} />
      )}

      <div className="flex flex-wrap justify-between gap-x-10 gap-y-3">
        <div>
          <h2 className="text-lg font-semibold">{due > 0 ? 'Bill' : 'Receipt'}</h2>
          <p>{invoiceNumber}</p>
          <p>{formatDate(createdAt)}</p>
        </div>
        <div className="min-w-0">
          <p className="font-semibold wrap-anywhere">{patientName ?? 'Name not recorded'}</p>
          {patientMrn && <p className="text-zinc-600">{patientMrn}</p>}
          {patientPhone && <p className="text-zinc-600">{formatPhone(patientPhone)}</p>}
        </div>
      </div>

      <dl>
        {toBillLines(invoice).map((line) => (
          <SheetLine key={line.key ?? line.label} {...line} />
        ))}
        {paymentLines.map(({ key, ...line }) => (
          <SheetLine key={key} {...line} />
        ))}
        <SheetLine label={due > 0 ? 'Still to pay' : 'Nothing left to pay'} amount={due} isStrong />
      </dl>
      {notes && <p className="whitespace-pre-line">Note: {notes}</p>}

      <p className="mt-auto border-t border-zinc-200 pt-3 text-xs text-zinc-600">
        SAC {SAC_CODE}. Healthcare services, exempt from GST (Notification 12/2017). Made by computer, so no signature is needed.
      </p>
    </div>
  );
}

function SheetLine({ label, amount, isTotal, isStrong }: { label: string; amount: number; isTotal?: boolean; isStrong?: boolean }) {
  return (
    <div
      className={cn(
        'print-avoid-break flex items-baseline justify-between gap-4 border-b border-zinc-200 py-2',
        isStrong && 'font-semibold',
        isTotal && 'border-t-2 border-t-zinc-800 text-[1.15em] font-semibold',
      )}
    >
      <dt className="min-w-0 wrap-anywhere">{label}</dt>
      <dd className="whitespace-nowrap">{formatCurrency(amount)}</dd>
    </div>
  );
}
