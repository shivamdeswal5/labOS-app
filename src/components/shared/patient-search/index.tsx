'use client';

import { useState } from 'react';
import { Search, User } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useSearchPatients } from '@/features/patients/list-patients/use-list-patients';
import type { Patient } from '@/features/patients/patients.interface';

interface PatientSearchProps {
  onSelect: (patient: Patient) => void;
  /** What to do when nobody matches; it differs per form. */
  noMatchHint: string;
}

/** Finds a returning patient, so their history stays on one record. */
export function PatientSearch({ onSelect, noMatchHint }: PatientSearchProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const { data: patients, isFetching, error } = useSearchPatients(searchTerm);

  return (
    <div className="relative">
      <Search className="w-3.5 h-3.5 absolute left-3 top-[1.125rem] -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        aria-label="Search patients"
        placeholder="Search by name, mobile or patient number"
        className="pl-9"
      />
      {searchTerm.trim().length >= 2 && (
        <div className="absolute top-10 inset-x-0 z-20 bg-card border border-border rounded-md elevation-overlay max-h-48 overflow-y-auto p-1 text-xs">
          {error ? (
            <p role="alert" className="py-3 text-center text-destructive">The search failed: {error.message}</p>
          ) : patients?.length ? (
            patients.map((patient) => (
              <button
                key={patient.id}
                type="button"
                onClick={() => onSelect(patient)}
                className="w-full flex items-center justify-between gap-3 p-2 rounded text-left hover:bg-accent transition-colors"
              >
                <span className="flex items-center gap-2">
                  <User className="w-3.5 h-3.5 text-muted-foreground" />
                  <span className="font-semibold text-foreground">{patient.name}</span>
                  <span className="font-mono text-muted-foreground">{patient.patientNumber}</span>
                </span>
                <span className="text-muted-foreground">{patient.phone ?? 'No mobile'}</span>
              </button>
            ))
          ) : (
            <p className="py-3 text-center text-muted-foreground">
              {isFetching ? 'Searching…' : `No patient matches “${searchTerm}”. ${noMatchHint}`}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
