'use client';

import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { FormError } from '@/components/form/form-error';
import { RecordBar, RecordHero, RecordSheet } from '@/components/layout/split-page';
import { Button } from '@/components/ui/button';
import type { MasterPanel } from '@/features/panels/panels.interface';
import { useUpdatePanel } from '@/features/panels/update-panel/use-update-panel';
import { useRBAC } from '@/hooks/use-rbac';
import { formatCurrency } from '@/lib/formatters';
import { describeReadyTime } from '../../tests.formatter';
import { ResultDrawer } from '../result-drawer';
import { TestDrawer } from '../test-drawer';
import { ResultRow } from './_components/result-row';

interface TestRecordProps {
  test: MasterPanel;
  tests: MasterPanel[];
  onBack: () => void;
}

type OpenDrawer = { kind: 'TEST' } | { kind: 'RESULT'; resultId?: string };

/** One test: its price, and the normal range of every result in it. Everyone may look; the owner changes it. */
export function TestRecord({ test, tests, onBack }: TestRecordProps) {
  const { can } = useRBAC();
  const updatePanel = useUpdatePanel();
  const [openDrawer, setOpenDrawer] = useState<OpenDrawer | null>(null);
  const closeDrawer = () => setOpenDrawer(null);
  const canEdit = can('SETTINGS:TEST_CATALOG');
  const { name, category, specimens, needsFasting, price, cost, isOffered, doneThisMonth, sections } = test;
  const details = [category, describeReadyTime(test), needsFasting && 'The patient must be fasting'].filter(Boolean).join('. ');

  return (
    <>
      <RecordBar title={name} subtitle={category} backLabel="Back to all tests" onBack={onBack}>
        {canEdit && (
          <Button type="button" variant="ghost" size="icon" onClick={() => setOpenDrawer({ kind: 'TEST' })} aria-label="Edit test" className="hover:bg-white/10">
            <Pencil className="size-5" />
          </Button>
        )}
      </RecordBar>

      <RecordHero>
        <div className="hidden flex-wrap items-center gap-x-3 gap-y-4 sm:flex">
          <div className="min-w-0 flex-[1_1_280px]">
            <h1 className="text-[40px] leading-[1.05] font-medium tracking-[-0.03em] wrap-anywhere">{name}</h1>
            <p className="mt-2.5 text-base text-deep-muted">{details}</p>
          </div>
          {canEdit && (
            <Button type="button" variant="onDeep" onClick={() => setOpenDrawer({ kind: 'TEST' })}>
              <Pencil className="size-4.5" />
              Edit test
            </Button>
          )}
        </div>
        <p className="flex flex-wrap items-baseline gap-x-2.5 sm:mt-10 sm:gap-x-3.5">
          <span className="text-[44px] leading-none font-medium tracking-[-0.045em] sm:text-[88px] sm:leading-[.95]">{formatCurrency(price)}</span>
          <span className="text-lg font-medium tracking-tight sm:text-2xl">
            {cost === null ? 'for one test' : price >= cost ? `${formatCurrency(price - cost)} left after ${formatCurrency(cost)} cost` : `${formatCurrency(cost - price)} less than it costs you`}
          </span>
        </p>
        <p className="mt-1.5 text-deep-muted sm:mt-3 sm:text-base">
          {isOffered ? `Done ${doneThisMonth} ${doneThisMonth === 1 ? 'time' : 'times'} this month` : 'Not offered now'}
          <span className="sm:hidden">. {describeReadyTime(test)}</span>
        </p>
      </RecordHero>

      <RecordSheet aria-label="Results and samples">
        <section>
          <h2 className="mb-1.5 text-xl font-semibold tracking-tight">Results in this test</h2>
          {sections.map((section) => (
            <div key={section.id}>
              {sections.length > 1 && <h3 className="pt-3 text-sm font-semibold text-muted-foreground">{section.name}</h3>}
              {section.parameters.map((result) => (
                <ResultRow key={result.id} result={result} onOpen={canEdit ? () => setOpenDrawer({ kind: 'RESULT', resultId: result.id }) : undefined} />
              ))}
            </div>
          ))}
          {canEdit && (
            <Button type="button" variant="link" onClick={() => setOpenDrawer({ kind: 'RESULT' })} className="px-0">
              Add a result
            </Button>
          )}
        </section>
        <section>
          <h2 className="mb-1.5 text-xl font-semibold tracking-tight">Samples to take</h2>
          {specimens.length > 0 ? (
            <ul>
              {specimens.map((specimen) => (
                <li key={specimen}>{specimen}</li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">Not set yet</p>
          )}
          {needsFasting && <p className="mt-1 sm:hidden">The patient must be fasting.</p>}
        </section>
        {canEdit && (
          <div className="space-y-2">
            <p className="text-muted-foreground">Reports already signed stay as they are when you change a test.</p>
            <FormError title="The test was not changed" error={updatePanel.error} />
            <Button
              type="button"
              variant="link"
              disabled={updatePanel.isPending}
              onClick={() => updatePanel.mutate({ id: test.id, dto: { isOffered: !isOffered } })}
              className={isOffered ? 'px-0 text-destructive' : 'px-0'}
            >
              {isOffered ? 'Stop offering this test' : 'Offer this test again'}
            </Button>
          </div>
        )}
      </RecordSheet>

      {openDrawer?.kind === 'TEST' && <TestDrawer test={test} tests={tests} onClose={closeDrawer} onSaved={closeDrawer} />}
      {openDrawer?.kind === 'RESULT' && <ResultDrawer test={test} resultId={openDrawer.resultId} onClose={closeDrawer} />}
    </>
  );
}
