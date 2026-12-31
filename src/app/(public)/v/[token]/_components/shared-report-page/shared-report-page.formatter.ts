import type { SharedReport } from '@/features/reports/reports.interface';
import { printedPanelsOf } from '@/lib/printed-parameter';
import { formatPatientAge } from '@/lib/patient-age';
import { NO_RANGE_TEXT } from '@/lib/range-checker';
import { groupResults, readResults, type GroupedResults, type ReadResult } from '@/lib/read-results';
import { TEXTS, type PatientLanguage } from './shared-report-page.texts';

/** The results, with their Hindi names where the lab has them. */
export function readForPatient(report: SharedReport, language: PatientLanguage): GroupedResults {
  const results = readResults(report);
  if (language === 'en') return groupResults(results);
  const localNames = new Map(
    printedPanelsOf(report)
      .flatMap(({ sections }) => sections.flatMap(({ parameters }) => parameters))
      .map(({ id, nameLocal }) => [id, nameLocal]),
  );
  return groupResults(results.map((result) => ({ ...result, name: localNames.get(result.id) || result.name })));
}

/** The one thing to know first. "All normal" is said only when every result was compared with a range. */
export function toHeadline({ critical, outside, normal, notChecked }: GroupedResults, hasOtherLabResults: boolean, language: PatientLanguage) {
  const texts = TEXTS[language];
  const end = language === 'hi' ? '।' : '.';
  if (critical.length > 0) {
    return { title: texts.speakToday, detail: critical.map(({ name, badgeLabel }) => `${name}: ${texts.words[badgeLabel]}${end}`).join(' ') };
  }
  if (outside.length > 0) return { title: texts.outsideTitle(outside.length), detail: texts.outsideHint };
  if (normal.length > 0 && notChecked.length === 0 && !hasOtherLabResults) return { title: texts.allNormal, detail: null };
  return { title: texts.ready, detail: notChecked.length > 0 ? texts.readyHint : null };
}

/** The unit, unless the text already ends with it: "0-5 /HPF" typed for a test counted per HPF. */
export const unitAfter = (text: string, unit: string): string => (unit && text.trimEnd().endsWith(unit) ? '' : unit);

/** "12 – 15.5" as "Normal is 12 to 15.5 g/dL". Null when the test has no range for this patient. */
export function describeUsual({ formattedRange, unit }: ReadResult, language: PatientLanguage): string | null {
  if (formattedRange === NO_RANGE_TEXT) return null;
  const { usual, range } = TEXTS[language];
  const words = formattedRange
    .replace(/^([\d.]+) – ([\d.]+)$/, range.between)
    .replace(/^≥ ([\d.]+)$/, range.atLeast)
    .replace(/^≤ ([\d.]+)$/, range.atMost);
  return `${usual} ${words} ${unitAfter(words, unit)}`.trim();
}

/** "Asha Devi, 31 years. 24 December 2026" */
export function describePatient({ patient, sampleCollectedAt, createdAt }: SharedReport, language: PatientLanguage): string {
  const { units, locale } = TEXTS[language];
  const age = formatPatientAge(patient?.age).replace(/(yrs|months|days|day)$/, (unit) => units[unit as keyof typeof units]);
  const day = new Intl.DateTimeFormat(locale, { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' }).format(
    new Date(sampleCollectedAt ?? createdAt),
  );
  return `${[patient?.name, age].filter(Boolean).join(', ')}${language === 'hi' ? '।' : '.'} ${day}`;
}
