import Link from 'next/link';
import { Plus } from 'lucide-react';
import { ListHeading, ListRow, SplitList } from '@/components/layout/split-page';
import { CutText } from '@/components/shared/cut-text';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/ui/search-input';
import type { ReferringDoctor } from '@/features/referrals/referrals.interface';
import { useRBAC } from '@/hooks/use-rbac';
import { shortDoctorName } from '@/lib/doctor-name';
import { cn } from '@/lib/utils';
import { describeDoctor, type DoctorGroup } from '../../doctors.formatter';

interface DoctorListProps {
  groups: DoctorGroup[];
  /** Everyone, whatever is searched. */
  doctors: ReferringDoctor[];
  searchText: string;
  onSearchChange: (text: string) => void;
  selectedId?: string;
  onOpen: (doctorId: string) => void;
}

export function DoctorList({ groups, doctors, searchText, onSearchChange, selectedId, onOpen }: DoctorListProps) {
  const { can } = useRBAC();
  const toPhoneCount = doctors.filter(({ patientToPhoneAbout }) => patientToPhoneAbout).length;
  const waitingCount = doctors.filter(({ waitingReportCount }) => waitingReportCount > 0).length;

  const addButton = (variant: 'mint' | 'outline', label: string) =>
    can('DOCTORS:EDIT') && (
      <Button asChild variant={variant}>
        <Link href="/referrals?new=doctor">
          <Plus className="size-4.5" />
          {label}
        </Link>
      </Button>
    );

  return (
    <SplitList
      label="Doctors"
      phoneHead={
        <>
          <div className="flex items-center justify-between gap-3">
            <h1 className="font-semibold">Doctors</h1>
            {addButton('mint', 'Add')}
          </div>
          <p className="mt-1 flex items-baseline gap-2.5">
            <span className="text-[44px] leading-none font-medium tracking-[-0.045em]">{toPhoneCount || waitingCount}</span>
            <span className="text-xl font-medium tracking-tight">{toPhoneCount > 0 ? 'to phone now' : 'waiting for reports'}</span>
          </p>
        </>
      }
      toolbar={<SearchInput value={searchText} onChange={onSearchChange} label="Search doctors" placeholder="Name, clinic or phone" />}
    >
      {groups.map(({ title, isUrgent, doctors: groupedDoctors }) => (
        <section key={title} className="pb-2">
          <ListHeading className={cn(isUrgent && 'text-destructive')}>{title}</ListHeading>
          {groupedDoctors.map((doctor) => {
            const line = describeDoctor(doctor);
            return (
              <ListRow key={doctor.id} isCurrent={doctor.id === selectedId} onOpen={() => onOpen(doctor.id)}>
                <span className="block text-base leading-snug font-semibold wrap-anywhere">{shortDoctorName(doctor.name)}</span>
                {doctor.clinic && <CutText className="text-sm text-muted-foreground">{doctor.clinic}</CutText>}
                {line && (
                  <span className={cn('mt-0.5 block text-sm', isUrgent ? 'font-semibold text-destructive' : 'text-muted-foreground')}>{line}</span>
                )}
              </ListRow>
            );
          })}
        </section>
      ))}
      {groups.length === 0 && (
        <div className="px-5 py-8 text-center">
          <p className="mb-4 font-semibold">{doctors.length === 0 ? 'No doctors yet' : 'No doctor found'}</p>
          {addButton('outline', 'Add a doctor')}
        </div>
      )}
    </SplitList>
  );
}
