'use client';

import { EllipsisCell, TablePagination } from '@/components/shared';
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
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/40 text-muted-foreground border-b border-border">
            <tr>
              <th className="py-2.5 px-3 font-semibold">Patient</th>
              <th className="py-2.5 px-3 font-semibold">Contact</th>
              <th className="py-2.5 px-3 font-semibold">Registered</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {visiblePatients.map((patient) => (
              <tr
                key={patient.id}
                onClick={() => onSelect(patient.id)}
                className={cn('cursor-pointer', patient.id === selectedId ? 'bg-primary/5 dark:bg-primary/10' : 'hover:bg-muted/30')}
              >
                <td className="py-2.5 px-3">
                  {/* The button makes the row reachable by keyboard. */}
                  <button type="button" className="block max-w-full text-left hover:underline">
                    <EllipsisCell value={patient.name} className="font-semibold text-foreground" />
                  </button>
                  <p className="text-muted-foreground">
                    {describeAgeAndSex(patient)} · <span className="font-mono">{patient.patientNumber}</span>
                  </p>
                </td>
                <td className="py-2.5 px-3">
                  <p className="font-mono text-foreground whitespace-nowrap">{patient.phone || '—'}</p>
                  <EllipsisCell value={patient.address || ''} className="text-muted-foreground" />
                </td>
                <td className="py-2.5 px-3 text-muted-foreground whitespace-nowrap">{formatDate(patient.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TablePagination totalCount={patients.length} />
    </div>
  );
}
