'use client';

import { TablePagination } from '@/components/shared';
import type { ReferringDoctor } from '@/features/referrals/referrals.interface';
import { useTablePage } from '@/hooks/use-table-page';
import { formatCurrency } from '@/lib/formatters';
import { cn } from '@/lib/utils';
import { describeCommission } from '../../doctors-tab.formatter';

interface DoctorTableProps {
  doctors: ReferringDoctor[];
  selectedId?: string;
  onSelect: (id: string) => void;
}

export function DoctorTable({ doctors, selectedId, onSelect }: DoctorTableProps) {
  const visibleDoctors = useTablePage(doctors);

  return (
    <div className="overflow-hidden rounded-2xl bg-card shadow-sheet">
      <div>
        <table className="w-full text-left">
          <thead className="border-b border-line text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Doctor</th>
              <th className="hidden px-3 py-3 font-medium sm:table-cell">Clinic</th>
              <th className="hidden px-3 py-3 font-medium sm:table-cell">Commission</th>
              <th className="px-4 py-3 text-right font-medium">Unpaid</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {visibleDoctors.map((doctor) => (
              <tr
                key={doctor.id}
                onClick={() => onSelect(doctor.id)}
                className={cn('cursor-pointer', doctor.id === selectedId ? 'bg-chosen' : 'hover:bg-secondary')}
              >
                <td className="px-4 py-3">
                  {/* The button makes the row reachable by keyboard. */}
                  <button type="button" className="text-left font-semibold hover:underline">
                    {doctor.name}
                  </button>
                  <p className="text-muted-foreground">{doctor.phone || '—'}</p>
                </td>
                <td className="hidden px-3 py-3 sm:table-cell">{doctor.clinic || '—'}</td>
                <td className="hidden px-3 py-3 sm:table-cell">{describeCommission(doctor)}</td>
                <td
                  className={cn(
                    'px-4 py-3 text-right font-semibold whitespace-nowrap',
                    doctor.pendingAmount > 0 ? 'text-caution' : 'text-muted-foreground',
                  )}
                >
                  {formatCurrency(doctor.pendingAmount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <TablePagination totalCount={doctors.length} />
    </div>
  );
}
