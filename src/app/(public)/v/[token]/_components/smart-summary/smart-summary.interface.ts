export type SummaryLanguage = 'en' | 'hi';

/** A printed result together with its explanation. */
export interface ExplainedResult {
  id: string;
  name: string;
  value: string;
  unit: string | null;
  status: 'IN_RANGE' | 'OUT_OF_RANGE' | 'NOT_COMPARED';
  explanation: Record<SummaryLanguage, string>;
  tip: Record<SummaryLanguage, string | null | undefined>;
}
