import type { ComponentProps, ReactNode } from 'react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface SplitPageProps {
  /** Usually a `SplitList`. */
  list: ReactNode;
  /** `RecordBar`, `RecordHero`, `RecordSheet` and `RecordFoot`. */
  record: ReactNode;
  /** On a phone the list and the record take turns. */
  isRecordOpen: boolean;
}

/** A list and what is opened from it: side by side over the deep area on a computer, one after the other on a phone. */
export function SplitPage({ list, record, isRecordOpen }: SplitPageProps) {
  return (
    <div
      data-record-open={isRecordOpen || undefined}
      className="relative isolate flex flex-1 flex-col max-sm:flex-1 sm:grid sm:grid-cols-[17rem_minmax(0,1fr)] sm:items-start sm:gap-5.5 sm:overflow-x-clip sm:px-5 sm:pt-3 sm:pb-8 lg:grid-cols-[21.25rem_minmax(0,1fr)] lg:gap-9 lg:pr-8 lg:pl-6"
    >
      <div className={cn('flex-1 flex-col sm:sticky sm:top-21 sm:flex', isRecordOpen ? 'hidden' : 'flex')}>{list}</div>
      <div className={cn('min-w-0 flex-1 flex-col sm:flex', isRecordOpen ? 'flex' : 'hidden')}>{record}</div>
    </div>
  );
}

interface SplitListProps {
  label: string;
  /** The deep top of the list on a phone. On a computer the menu already says where you are. */
  phoneHead: ReactNode;
  /** Search and tabs: they stay in sight while the list scrolls. */
  toolbar?: ReactNode;
  children: ReactNode;
}

export function SplitList({ label, phoneHead, toolbar, children }: SplitListProps) {
  return (
    <>
      <div className="bg-deep px-5 pt-1 pb-10 text-deep-foreground sm:hidden">{phoneHead}</div>
      <section
        aria-label={label}
        className="relative -mt-5.5 flex-1 rounded-t-3xl bg-card pb-2 sm:mt-0 sm:max-h-[calc(100dvh-6.25rem)] sm:flex-none sm:overflow-y-auto sm:rounded-[20px] sm:shadow-sheet"
      >
        {toolbar && <div className="sticky top-0 z-10 space-y-3 rounded-t-3xl bg-card px-3.5 pt-3.5 pb-2 sm:rounded-none sm:px-4 sm:pt-4">{toolbar}</div>}
        {children}
      </section>
    </>
  );
}

/** The heading above a part of the list. */
export function ListHeading({ className, ...props }: ComponentProps<'h2'>) {
  return <h2 className={cn('px-5.5 pt-3 pb-1.5 text-sm font-semibold text-muted-foreground', className)} {...props} />;
}

interface ListRowProps {
  isCurrent: boolean;
  onOpen: () => void;
  className?: string;
  children: ReactNode;
}

export function ListRow({ isCurrent, onOpen, className, children }: ListRowProps) {
  return (
    <button
      type="button"
      aria-current={isCurrent || undefined}
      onClick={onOpen}
      className={cn(
        'mx-2 my-0.5 block min-h-16 w-[calc(100%-16px)] rounded-[14px] px-3.5 py-2.5 text-left hover:bg-accent sm:aria-[current]:bg-chosen',
        className,
      )}
    >
      {children}
    </button>
  );
}

interface RecordBarProps {
  title: string;
  subtitle: string;
  backLabel: string;
  onBack: () => void;
  /** Icon buttons. */
  children?: ReactNode;
}

/** Phone only: who this is, and the way back to the list. Stays at the top. */
export function RecordBar({ title, subtitle, backLabel, onBack, children }: RecordBarProps) {
  return (
    <div className="sticky top-0 z-20 flex items-center gap-0.5 bg-deep py-1.5 pr-2 pl-1 text-deep-foreground sm:hidden">
      <Button type="button" variant="ghost" size="icon" onClick={onBack} aria-label={backLabel} className="hover:bg-white/10">
        <ChevronLeft className="size-6" />
      </Button>
      <div className="min-w-0 flex-1">
        <p className="text-lg leading-tight font-semibold wrap-anywhere">{title}</p>
        <p className="text-sm text-deep-muted">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

/** The deep top of the record. On a computer the deep area also runs behind the list and under the edge of the sheet. */
export function RecordHero({ children }: { children: ReactNode }) {
  return (
    <div className="bg-deep px-5 pt-2 pb-12 text-deep-foreground sm:relative sm:px-0 sm:pt-2 sm:pb-8.5 sm:before:absolute sm:before:-inset-x-[100vw] sm:before:-top-3.5 sm:before:-bottom-18 sm:before:-z-10 sm:before:bg-deep">
      {children}
    </div>
  );
}

/** The white sheet with everything about the record. */
export function RecordSheet({ className, ...props }: ComponentProps<'article'>) {
  return (
    <article
      className={cn('relative -mt-7 flex-1 space-y-6.5 rounded-t-3xl bg-card px-5 pt-6 pb-7 sm:mt-0 sm:rounded-[20px] sm:px-8 sm:shadow-sheet', className)}
      {...props}
    />
  );
}

/** Phone only: the next step, within reach of a thumb. */
export function RecordFoot({ children }: { children: ReactNode }) {
  return (
    <div className="sticky bottom-0 z-20 flex gap-2.5 bg-card px-4 pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] shadow-[0_-1px_0_var(--color-border)] *:flex-1 sm:hidden">
      {children}
    </div>
  );
}
