'use client';

import { TablePagination } from '@/components/shared';
import { CutText } from '@/components/shared/cut-text';
import type { Patient } from '@/features/patients/patients.interface';
import { useTablePage } from '@/hooks/use-table-page';
import { formatDate } from '@/lib/formatters';
import { describeAgeAndSex } from '@/lib/patient-age';
import { cn } from '@/lib/utils';

interface PatientListProps {
  patients: Patient[];
  selectedId?: string;
  onSelect: (id: string) => void;
}

export function PatientList({ patients, selectedId, onSelect }: PatientListProps) {
  const visiblePatients = useTablePage(patients);

  return (
    <div className="overflow-hidden rounded-2xl bg-card shadow-sheet">
      <div>
        <table className="w-full table-fixed text-left">
          <thead className="border-b border-line text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Patient</th>
              <th className="w-37 px-3 py-3 font-medium sm:w-auto">Contact</th>
              <th className="hidden w-32 px-3 py-3 font-medium sm:table-cell">Registered</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {visiblePatients.map((patient) => (
              <tr
                key={patient.id}
                onClick={() => onSelect(patient.id)}
                className={cn('cursor-pointer', patient.id === selectedId ? 'bg-chosen' : 'hover:bg-secondary')}
              >
                <td className="px-4 py-3">
                  {/* The button makes the row reachable by keyboard. */}
                  <button type="button" className="block max-w-full text-left hover:underline">
                    <CutText className="font-semibold text-foreground">{patient.name}</CutText>
                  </button>
                  <p className="text-muted-foreground">
                    {describeAgeAndSex(patient)}
                    <span className="hidden sm:inline">, {patient.patientNumber}</span>
                  </p>
                </td>
                <td className="py-2.5 px-3">
                  <p className="whitespace-nowrap">{patient.phone || '—'}</p>
                  <CutText className="text-muted-foreground">{patient.address || ''}</CutText>
                </td>
                <td className="hidden px-3 py-3 whitespace-nowrap text-muted-foreground sm:table-cell">{formatDate(patient.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TablePagination totalCount={patients.length} />
    </div>
  );
}
