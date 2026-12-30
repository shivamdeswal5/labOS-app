import type { DetailedReport } from '@/features/reports/reports.interface';

/** The sample was taken then, which may be a day before the report was made. */
export const sampledAt = ({ sampleCollectedAt, createdAt }: Pick<DetailedReport, 'sampleCollectedAt' | 'createdAt'>): string => sampleCollectedAt ?? createdAt;
