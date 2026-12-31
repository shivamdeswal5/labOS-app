import type { ReactNode } from 'react';
import { PageHero } from '@/components/layout/page-hero';
import { formatWeekday } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import type { TodayFigures } from '../../today.interface';

interface TodayHeroProps {
  /** Missing when the reports could not be loaded: a zero would read as "nothing to do". */
  figures?: TodayFigures;
  now?: number;
  /** The owner's row and the doctors to phone, under the numbers. */
  children?: ReactNode;
}

/** The one number that matters now, and three that explain it. */
export function TodayHero({ figures, now, children }: TodayHeroProps) {
  if (!figures) {
    return (
      <PageHero>
        <h1 className="text-[36px] leading-tight font-medium tracking-tight">Today</h1>
      </PageHero>
    );
  }

  const { toFinish, late, readyToSign, signedToday } = figures;
  return (
    <PageHero className="flex flex-wrap items-end justify-between gap-x-8 gap-y-5">
      <div>
        <p className="hidden text-deep-muted sm:block">{formatWeekday(now)}</p>
        <h1 className="flex items-baseline gap-3 sm:mt-3">
          <span className="text-[44px] leading-none font-medium tracking-[-0.045em] sm:text-[88px] sm:leading-[.95]">{toFinish}</span>
          <span className="text-xl font-medium tracking-tight sm:text-[28px]">{toFinish === 1 ? 'report' : 'reports'} to finish</span>
        </h1>
        <p className="mt-2 text-sm text-deep-muted sm:hidden">
          {late > 0 && <strong className="font-semibold text-[#ffb1a7]">{late} late, </strong>}
          {readyToSign} ready to sign, {signedToday} signed today
        </p>
      </div>
      <dl className="hidden gap-8 sm:flex">
        <Figure value={late} label="late" lineClass={late > 0 ? 'border-[#ff7a6b]' : 'border-white/35'} />
        <Figure value={readyToSign} label="ready to sign" lineClass="border-[#7fd1cb]" />
        <Figure value={signedToday} label="signed today" lineClass="border-white/35" />
      </dl>
      <div className="flex basis-full flex-col gap-3 empty:hidden max-sm:-mx-2">{children}</div>
    </PageHero>
  );
}

function Figure({ value, label, lineClass }: { value: number; label: string; lineClass: string }) {
  return (
    <div className={cn('flex flex-col-reverse border-l-3 pl-4', lineClass)}>
      <dt className="mt-1 text-sm text-deep-muted">{label}</dt>
      <dd className="text-4xl leading-none font-medium tracking-tight">{value}</dd>
    </div>
  );
}
