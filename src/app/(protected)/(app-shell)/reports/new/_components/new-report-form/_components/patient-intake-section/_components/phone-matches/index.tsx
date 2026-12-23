import { describeAgeAndSex } from '@/lib/patient-age';
import { User } from 'lucide-react';
import type { Patient } from '@/features/patients/patients.interface';

interface PhoneMatchesProps {
  patients: Patient[];
  onSelect: (patient: Patient) => void;
}

/** Patients already registered with the typed mobile. Families often share one, so staff choose. */
export function PhoneMatches({ patients, onSelect }: PhoneMatchesProps) {
  if (patients.length === 0) return null;

  return (
    <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 space-y-2">
      <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
        {patients.length === 1 ? 'A patient is' : `${patients.length} patients are`} already registered with this mobile
      </p>
      <div className="flex flex-wrap gap-2">
        {patients.map((patient) => (
          <button
            key={patient.id}
            type="button"
            onClick={() => onSelect(patient)}
            className="min-w-[200px] flex items-center gap-2 p-2 rounded-md bg-card border border-emerald-500/30 hover:border-emerald-500 text-left transition-colors"
          >
            <User className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
            <span>
              <span className="block text-xs font-semibold text-foreground">Use {patient.name}</span>
              <span className="block text-[11px] text-muted-foreground">
                {[describeAgeAndSex(patient), patient.patientNumber].join(' • ')}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
