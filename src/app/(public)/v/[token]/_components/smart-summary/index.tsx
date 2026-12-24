'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { QueryErrorState } from '@/components/shared';
import { SegmentedTabs } from '@/components/ui/segmented-tabs';
import { useGetPatientSmartSummary } from '@/features/reports/get-patient-smart-summary/use-get-patient-smart-summary';
import type { SharedReport } from '@/features/reports/reports.interface';
import { DoctorCallout } from './_components/doctor-callout';
import { ParameterCard } from './_components/parameter-card';
import { LANGUAGES, TEXTS } from './smart-summary.constants';
import { explainResults } from './smart-summary.formatter';
import type { SummaryLanguage } from './smart-summary.interface';

interface SmartSummaryProps {
  token: string;
  report: SharedReport;
}

/** The report explained in simple English or Hindi. */
export function SmartSummary({ token, report }: SmartSummaryProps) {
  const [language, setLanguage] = useState<SummaryLanguage>('en');
  const { data: summary, error, refetch, isFetching } = useGetPatientSmartSummary(token);

  if (error) {
    return (
      <QueryErrorState
        title="The simple summary is not available now. Your report itself is complete"
        error={error}
        onRetry={refetch}
        isRetrying={isFetching}
      />
    );
  }
  if (!summary) {
    return (
      <p className="flex items-center justify-center gap-2 p-12 text-sm text-muted-foreground">
        <Loader2 className="w-4 h-4 animate-spin" />
        Writing the summary… / सारांश तैयार हो रहा है…
      </p>
    );
  }

  const texts = TEXTS[language];
  const { explained, testedCount, inRangeCount, outOfRangeCount } = explainResults(report, summary);
  const counts = [
    { label: texts.tested, count: testedCount },
    { label: texts.inRange, count: inRangeCount },
    { label: texts.outOfRange, count: outOfRangeCount },
  ];

  return (
    <div lang={language} className="space-y-4">
      <section className="p-5 space-y-3 bg-card rounded-xl border border-border">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-bold">{texts.title}</h2>
          <SegmentedTabs label="Language / भाषा" tabs={LANGUAGES} value={language} onChange={setLanguage} />
        </div>
        <p className="text-sm text-muted-foreground">{language === 'hi' ? summary.overviewTextHi : summary.overviewTextEn}</p>
        <dl className="grid grid-cols-3 gap-3 pt-3 border-t border-border">
          {counts.map(({ label, count }) => (
            <div key={label}>
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="text-xl font-bold tabular-nums">{count}</dd>
            </div>
          ))}
        </dl>
      </section>
      <ul className="space-y-3">
        {explained.map((result) => (
          <ParameterCard key={result.id} result={result} language={language} />
        ))}
      </ul>
      <DoctorCallout
        token={token}
        report={report}
        language={language}
        recommendation={language === 'hi' ? summary.consultationRecommendationHi : summary.consultationRecommendationEn}
      />
      <p className="px-1 text-sm text-muted-foreground">{texts.disclaimer}</p>
    </div>
  );
}
