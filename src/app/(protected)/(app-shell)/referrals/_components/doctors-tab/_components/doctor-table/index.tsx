'use client';

import { EllipsisCell, TablePagination } from '@/components/shared';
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
    <div className="bg-card rounded-xl border border-border shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-muted/40 text-muted-foreground border-b border-border">
            <tr>
              <th className="py-2.5 px-3 font-semibold">Doctor</th>
              <th className="py-2.5 px-3 font-semibold">Clinic</th>
              <th className="py-2.5 px-3 font-semibold">Commission</th>
              <th className="py-2.5 px-3 font-semibold text-right">Unpaid</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {visibleDoctors.map((doctor) => (
              <tr
                key={doctor.id}
                onClick={() => onSelect(doctor.id)}
                className={cn('cursor-pointer', doctor.id === selectedId ? 'bg-primary/5 dark:bg-primary/10' : 'hover:bg-muted/30')}
              >
                <td className="py-2.5 px-3">
                  {/* The button makes the row reachable by keyboard. */}
                  <button type="button" className="block max-w-full text-left hover:underline">
                    <EllipsisCell value={doctor.name} className="font-semibold text-foreground" />
                  </button>
                  <p className="font-mono text-muted-foreground">{doctor.phone || '—'}</p>
                </td>
                <td className="py-2.5 px-3">
                  <EllipsisCell value={doctor.clinic || '—'} />
                </td>
                <td className="py-2.5 px-3 whitespace-nowrap">{describeCommission(doctor)}</td>
                <td
                  className={cn(
                    'py-2.5 px-3 text-right font-mono font-semibold',
                    doctor.pendingAmount > 0 ? 'text-amber-700 dark:text-amber-400' : 'text-muted-foreground',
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
