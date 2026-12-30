import type { ReportGroup } from '../../today.interface';
import { ReportCard } from './_components/report-card';
import { ReportRow } from './_components/report-row';

interface TodayListProps {
  groups: ReportGroup[];
  now: number;
  /** False when more pages follow: a count beside a heading would then be too low. */
  areAllShown: boolean;
}

/** Rows with columns on a computer; under 960 pixels each report becomes a small card. */
export function TodayList({ groups, now, areAllShown }: TodayListProps) {
  return groups.map(({ key, title, reports }) => (
    <section key={key}>
      <h2 className="px-5 pt-3.5 pb-1 text-sm font-semibold sm:px-7 sm:pt-4.5 sm:pb-1.5">
        {title}
        {areAllShown && <span className="ml-1.5 text-muted-foreground">{reports.length}</span>}
      </h2>
      <div className="hidden md:block">
        {reports.map((report) => (
          <ReportRow key={report.id} report={report} now={now} />
        ))}
      </div>
      <div className="md:hidden">
        {reports.map((report) => (
          <ReportCard key={report.id} report={report} now={now} />
        ))}
      </div>
    </section>
  ));
}
