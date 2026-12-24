'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { TriangleAlert } from 'lucide-react';
import { useUnsavedResults } from '@/providers/unsaved-results-provider';

/** Results that could not be saved after their page was left. The page itself shows its own message. */
export function UnsavedResultsBanner() {
  const pathname = usePathname();
  const { unsaved } = useUnsavedResults();
  const failed = Object.entries(unsaved).filter(([reportId, { error }]) => error && pathname !== `/reports/${reportId}/entry`);

  return failed.map(([reportId, { reportNumber, error }]) => (
    <p key={reportId} role="alert" className="flex flex-wrap items-center gap-x-2 bg-critical-wash px-5 py-2.5 text-destructive sm:px-8 print:hidden">
      <TriangleAlert className="size-5 shrink-0" />
      <span>
        <strong>The results of {reportNumber} are not saved.</strong> {error}
      </span>
      <Link href={`/reports/${reportId}/entry`} className="font-semibold underline underline-offset-4">
        Open and save
      </Link>
    </p>
  ));
}
