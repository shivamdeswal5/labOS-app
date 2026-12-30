import Link from 'next/link';
import { Plus } from 'lucide-react';
import { ListHeading, ListRow, SplitList } from '@/components/layout/split-page';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import type { ListedPatient } from '@/features/patients/patients.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { dayInIndia, formatDate, formatDayMonth, todayInIndia } from '@/lib/formatters';
import type { Page } from '@/lib/page';
import { describeAgeAndSex } from '@/lib/patient-age';
import { formatPhone } from '@/lib/phone';

interface PatientListProps {
  page: Page<ListedPatient>;
  isStale: boolean;
  searchText: string;
  onSearchChange: (text: string) => void;
  /** What the list was searched for. */
  search: string;
  selectedId?: string;
  onOpen: (patient: ListedPatient) => void;
  onShowMore: () => void;
}

const isHereToday = ({ lastVisitAt }: ListedPatient) => lastVisitAt !== null && dayInIndia(lastVisitAt) === todayInIndia();

function describeLastVisit(patient: ListedPatient): string {
  if (!patient.lastVisitAt) return 'No visit yet';
  if (isHereToday(patient)) return '';
  const isThisYear = dayInIndia(patient.lastVisitAt).slice(0, 4) === todayInIndia().slice(0, 4);
  return isThisYear ? formatDayMonth(patient.lastVisitAt) : formatDate(patient.lastVisitAt);
}

export function PatientList({ page, isStale, searchText, onSearchChange, search, selectedId, onOpen, onShowMore }: PatientListProps) {
  const { can } = useRBAC();
  const { data: patients, total } = page;
  const groups = [
    { title: 'Here today', patients: patients.filter(isHereToday) },
    { title: 'Earlier', patients: patients.filter((patient) => !isHereToday(patient)) },
  ].filter((group) => group.patients.length > 0);
  const isSharedPhone = /^[\d\s+]{5,}$/.test(search) && patients.length > 1 && patients.every(({ phone }) => phone === patients[0].phone);

  return (
    <SplitList
      label="All patients"
      phoneHead={<h1 className="pt-1 text-4xl leading-tight font-medium tracking-tight">Patients</h1>}
      toolbar={<SearchInput value={searchText} onChange={onSearchChange} label="Search patients" placeholder="Name, phone or number" />}
    >
      {isSharedPhone && <p className="mx-4 mb-2 rounded-lg bg-accent px-3.5 py-2.5 text-sm">{patients.length} people use this number</p>}
      <div aria-busy={isStale} className="aria-busy:opacity-50">
        {groups.map(({ title, patients: groupedPatients }) => (
          <section key={title} className="pb-2">
            <ListHeading className="font-medium">{title}</ListHeading>
            {groupedPatients.map((patient) => (
              <ListRow key={patient.id} isCurrent={patient.id === selectedId} onOpen={() => onOpen(patient)}>
                <span className="flex items-baseline gap-2.5">
                  <span className="min-w-0 flex-1 text-base leading-snug font-semibold wrap-anywhere">{patient.name}</span>
                  <span className="text-sm whitespace-nowrap text-muted-foreground">{describeLastVisit(patient)}</span>
                </span>
                <span className="mt-0.5 flex flex-wrap justify-between gap-x-2.5 text-sm text-muted-foreground">
                  <span>{describeAgeAndSex(patient)}</span>
                  <span>{patient.phone && formatPhone(patient.phone)}</span>
                </span>
              </ListRow>
            ))}
          </section>
        ))}
        {patients.length < total && (
          <div className="px-4 py-3">
            <Button type="button" variant="outline" onClick={onShowMore} disabled={isStale} className="w-full">
              Show more, {total - patients.length} left
            </Button>
          </div>
        )}
        {total === 0 && (
          <div className="px-5 py-8 text-center">
            <p className="font-semibold">{search ? 'No patient found' : 'No patients yet'}</p>
            <p className="mt-1 mb-4 text-muted-foreground">
              {search ? 'Try the phone number, or part of the name.' : 'Patients appear here when you register their first sample.'}
            </p>
            {can('REPORTS:CREATE') && (
              <Button asChild variant="outline">
                <Link href="/reports/new">
                  <Plus className="size-4.5" />
                  Add a new patient
                </Link>
              </Button>
            )}
          </div>
        )}
      </div>
    </SplitList>
  );
}
