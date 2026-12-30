import type { Patient } from '@/features/patients/patients.interface';
import { describeAgeAndSex } from '@/lib/patient-age';

interface PhoneMatchesProps {
  patients: Patient[];
  onSelect: (patient: Patient) => void;
}

/** Patients already registered with the typed mobile. Families often share one, so staff choose. */
export function PhoneMatches({ patients, onSelect }: PhoneMatchesProps) {
  if (patients.length === 0) return null;

  return (
    <div role="group" aria-label="Patients with this number" className="space-y-2">
      {patients.map((patient) => (
        <button
          key={patient.id}
          type="button"
          onClick={() => onSelect(patient)}
          className="flex min-h-15 w-full items-center gap-3 rounded-lg bg-chosen px-3.5 py-2 text-left text-chosen-foreground"
        >
          <span className="min-w-0 flex-1">
            <span className="block font-semibold wrap-anywhere">{patient.name}</span>
            <span className="block text-sm">
              {describeAgeAndSex(patient)}, {patient.patientNumber}
            </span>
          </span>
          <span className="font-semibold text-primary">Use</span>
        </button>
      ))}
    </div>
  );
}
