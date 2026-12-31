'use client';

import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { Phone } from 'lucide-react';
import { A4DocumentSheet } from '@/components/shared/a4-document-sheet';
import { Button } from '@/components/ui/button';
import { getSharedReportPdf } from '@/features/reports/get-shared-report-pdf/get-shared-report-pdf.service';
import type { SharedReport } from '@/features/reports/reports.interface';
import { saveReportPdf } from '@/lib/save-report-pdf';
import { describePatient, readForPatient, toHeadline } from '../../shared-report-page.formatter';
import { LANGUAGES, TEXTS, type PatientLanguage } from '../../shared-report-page.texts';
import { FoldedResults } from '../folded-results';
import { OutsideResults } from '../outside-results';

const COLUMN = 'mx-auto w-full max-w-[640px] px-4';

/** The signed report in plain words, made for a phone: first whether to see a doctor, then what is outside normal. */
export function PatientReport({ report }: { report: SharedReport }) {
  const [language, setLanguage] = useState<PatientLanguage>('en');
  const downloadPdf = useMutation({
    mutationFn: async () => saveReportPdf(await getSharedReportPdf(report.shareToken), report.reportNumber),
  });

  const { lab, outsourcedTests, signer } = report;
  const texts = TEXTS[language];
  const results = readForPatient(report, language);
  const headline = toHeadline(results, outsourcedTests.length > 0, language);
  const outside = [...results.critical, ...results.outside];
  const remarks = report.remarks?.trim();
  const labPhone = lab.phoneNumbers.find(Boolean);

  return (
    <>
      <div lang={language} className="flex min-h-dvh flex-col print:hidden">
        <div className="bg-deep pb-16 text-deep-foreground">
          <div className={COLUMN}>
            <div className="flex min-h-16 items-center justify-between gap-3">
              <p className="min-w-0 font-semibold wrap-anywhere">{lab.name}</p>
              <div role="group" aria-label="Language / भाषा" className="flex shrink-0 rounded-lg bg-white/10 p-[3px]">
                {LANGUAGES.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    lang={value}
                    aria-pressed={value === language}
                    onClick={() => setLanguage(value)}
                    className="h-10.5 rounded-[9px] px-3.5 aria-pressed:bg-white aria-pressed:font-semibold aria-pressed:text-deep"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <p className="mt-5 text-deep-muted">{describePatient(report, language)}</p>
            <h1 className="mt-2 text-[34px] leading-[1.15] font-medium tracking-tight wrap-anywhere">{headline.title}</h1>
            {headline.detail && <p className="mt-3.5 text-[17px] leading-normal">{headline.detail}</p>}
          </div>
        </div>

        <main className={`${COLUMN} -mt-9 flex flex-1 flex-col gap-4 pb-6`}>
          {outside.length > 0 && <OutsideResults results={outside} language={language} />}
          {results.normal.length > 0 && <FoldedResults title={texts.normal(results.normal.length)} results={results.normal} language={language} />}
          {results.notChecked.length > 0 && <FoldedResults title={texts.notCompared} results={results.notChecked} language={language} />}
          {outsourcedTests.length > 0 && (
            <section className="rounded-2xl bg-card px-5 py-2 shadow-sheet">
              <h2 className="pt-3 pb-1 text-xl font-semibold">{texts.otherLab}</h2>
              {outsourcedTests.map(({ id, testName, referenceLabName, resultSummary }) => (
                <div key={id} className="border-t border-line py-3.5 wrap-anywhere">
                  <h3 className="font-semibold">{testName}</h3>
                  {resultSummary && <p className="whitespace-pre-line">{resultSummary}</p>}
                  <p className="text-muted-foreground">{texts.doneBy(referenceLabName)}</p>
                </div>
              ))}
            </section>
          )}
          {remarks && (
            <section className="rounded-2xl bg-card p-5 shadow-sheet">
              <h2 className="mb-1 text-xl font-semibold">{texts.note}</h2>
              <p className="whitespace-pre-line wrap-anywhere">{remarks}</p>
            </section>
          )}
          <section className="px-1 py-2">
            {signer && (
              <p>
                {texts.signedBy} {[signer.fullName, signer.qualification].filter(Boolean).join(', ')}
              </p>
            )}
            <p className="mt-2 text-muted-foreground">{texts.care}</p>
          </section>
        </main>

        <div className="sticky bottom-0 bg-card pt-2.5 pb-[calc(10px+env(safe-area-inset-bottom))] shadow-[0_-1px_0_var(--color-border)]">
          <div className={COLUMN}>
            {downloadPdf.error && (
              <p role="alert" className="mb-2 text-destructive">
                {texts.notDownloaded} {downloadPdf.error.message}
              </p>
            )}
            <div className="flex gap-2.5">
              {labPhone && (
                <Button asChild variant="outline" className="flex-1">
                  <a href={`tel:${labPhone.replace(/[^\d+]/g, '')}`}>
                    <Phone className="size-4.5" />
                    {texts.call}
                  </a>
                </Button>
              )}
              <Button type="button" onClick={() => downloadPdf.mutate()} disabled={downloadPdf.isPending} className="flex-1">
                {downloadPdf.isPending ? texts.downloading : texts.pdf}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Printing this page prints the report itself. */}
      <div className="hidden print:block">
        <A4DocumentSheet report={report} lab={lab} outsourcedTests={outsourcedTests} />
      </div>
    </>
  );
}
