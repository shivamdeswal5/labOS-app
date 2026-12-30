'use client';

import { useState } from 'react';
import Link from 'next/link';
import { RecordBar, RecordFoot, RecordHero, RecordSheet } from '@/components/layout/split-page';
import { Button, type ButtonProps } from '@/components/ui/button';
import type { OutsourcedTest } from '@/features/referrals/referrals.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { formatCurrency } from '@/lib/formatters';
import { headlineOf, historyOf } from '../../send-outs.formatter';
import { SendDrawer } from './_components/send-drawer';
import { TheirResultDrawer } from './_components/their-result-drawer';

interface SendOutRecordProps {
  sendOut: OutsourcedTest;
  now: number;
  onBack: () => void;
}

/** One test at another lab: the next step is always the main button. */
export function SendOutRecord({ sendOut, now, onBack }: SendOutRecordProps) {
  const { can } = useRBAC();
  const [openDrawer, setOpenDrawer] = useState<'SEND' | 'RESULT' | null>(null);
  const closeDrawer = () => setOpenDrawer(null);
  const { status, patientName, patientAge, patientSex, reportNumber, reportId, testName, referenceLabName, resultSummary, cost, notes } = sendOut;
  const { star, text } = headlineOf(sendOut, now);
  const person = [patientAge, patientSex?.toLowerCase()].filter(Boolean).join(', ');

  const nextButton = (variant: ButtonProps['variant']) => {
    if (status === 'PENDING' && can('REFERRALS:DISPATCH_OUTSOURCED')) {
      return (
        <Button type="button" variant={variant} onClick={() => setOpenDrawer('SEND')}>
          Mark as sent
        </Button>
      );
    }
    if (status === 'SENT') {
      return (
        <Button type="button" variant={variant} onClick={() => setOpenDrawer('RESULT')}>
          Type their result
        </Button>
      );
    }
    return (
      <Button asChild variant={variant}>
        <Link href={`/reports/${reportId}/preview?from=tests`}>Open report</Link>
      </Button>
    );
  };

  return (
    <>
      <RecordBar title={patientName} subtitle={`${testName}. Report ${reportNumber}`} backLabel="Back to all tests sent out" onBack={onBack} />
      <RecordHero>
        <div className="hidden flex-wrap items-center gap-x-3 gap-y-4 sm:flex">
          <div className="min-w-0 flex-[1_1_280px]">
            <h1 className="text-[40px] leading-[1.05] font-medium tracking-[-0.03em] wrap-anywhere">{patientName}</h1>
            <p className="mt-2.5 text-base text-deep-muted">{[person, `Report ${reportNumber}`].filter(Boolean).join('. ')}</p>
          </div>
          {nextButton('mint')}
        </div>
        <p className="flex flex-wrap items-baseline gap-x-2.5 sm:mt-10 sm:gap-x-3.5">
          <span className="text-[44px] leading-none font-medium tracking-[-0.045em] sm:text-[88px] sm:leading-[.95]">{star}</span>
          <span className="text-lg font-medium tracking-tight sm:text-2xl">{text}</span>
        </p>
        <p className="mt-3 hidden text-base text-deep-muted sm:block">{testName}</p>
      </RecordHero>

      <RecordSheet aria-label="What happened so far">
        {resultSummary && (
          <section>
            <h2 className="mb-1.5 text-xl font-semibold tracking-tight">Their result</h2>
            <p className="text-lg wrap-anywhere whitespace-pre-line">{resultSummary}</p>
            <p className="mt-1.5 text-muted-foreground">The report says that {referenceLabName} did this test.</p>
          </section>
        )}
        <section>
          <h2 className="mb-2.5 text-xl font-semibold tracking-tight">So far</h2>
          <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
            {historyOf(sendOut).map((line) => (
              <div key={line.text} className="contents">
                <dt className="text-muted-foreground">{line.at}</dt>
                <dd>{line.text}</dd>
              </div>
            ))}
          </dl>
        </section>
        {(cost !== null || notes) && (
          <section>
            <h2 className="mb-1.5 text-xl font-semibold tracking-tight">For your staff only</h2>
            {cost !== null && <p>It costs you {formatCurrency(cost)}.</p>}
            {notes && <p className="wrap-anywhere whitespace-pre-line">{notes}</p>}
          </section>
        )}
        {status === 'PENDING' && (
          <Button type="button" variant="link" onClick={() => setOpenDrawer('RESULT')} className="px-0">
            Their result is already here
          </Button>
        )}
      </RecordSheet>
      <RecordFoot>{nextButton('default')}</RecordFoot>

      {openDrawer === 'SEND' && <SendDrawer sendOut={sendOut} onClose={closeDrawer} />}
      {openDrawer === 'RESULT' && <TheirResultDrawer sendOut={sendOut} onClose={closeDrawer} />}
    </>
  );
}
