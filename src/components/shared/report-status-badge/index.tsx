import { Badge } from '@/components/ui/badge';
import type { ReportStatus } from '@/features/reports/reports.interface';
import { rulesFor } from '@/lib/report-status';

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  const { label, badgeVariant } = rulesFor({ status });
  return <Badge variant={badgeVariant}>{label}</Badge>;
}
