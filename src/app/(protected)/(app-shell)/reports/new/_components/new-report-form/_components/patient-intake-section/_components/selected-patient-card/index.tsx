import { describeAgeAndSex } from '@/lib/patient-age';
import { BadgeCheck, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { Patient } from '@/features/patients/patients.interface';

interface SelectedPatientCardProps {
  patient: Patient;
  onClear: () => void;
}

/** The saved record that will be used. Read-only here, because registering a sample does not change the patient. */
export function SelectedPatientCard({ patient, onClear }: SelectedPatientCardProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
      <div className="flex items-start gap-2.5">
        <BadgeCheck className="w-4 h-4 mt-0.5 text-emerald-600 shrink-0" />
        <div>
          <p className="text-sm font-semibold text-foreground">{patient.name}</p>
          <p className="text-sm text-muted-foreground">
            {[patient.patientNumber, describeAgeAndSex(patient), patient.isBirthDateEstimated && 'age approximate', patient.phone].filter(Boolean).join(' • ')}
          </p>
        </div>
      </div>
      <Button type="button" variant="outline" size="sm" onClick={onClear} className="gap-1.5 text-sm">
        <UserPlus className="w-3.5 h-3.5" />
        Choose someone else
      </Button>
    </div>
  );
}
