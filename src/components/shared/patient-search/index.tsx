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
  const { patients, isSearching, error } = useSearchPatients(searchTerm);

  return (
    <div className="relative">
      <Search className="absolute top-6 left-3.5 size-4.5 -translate-y-1/2 sm:top-5.5 text-muted-foreground" />
      <Input
        type="search"
        maxLength={100}
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        aria-label="Search patients"
        placeholder="Search by name, mobile or patient number"
        className="pl-10.5"
      />
      {searchTerm.trim().length >= 2 && (
        <div className="absolute inset-x-0 top-full z-20 mt-1.5 max-h-72 overflow-y-auto rounded-xl bg-card p-1.5 shadow-sheet">
          {error ? (
            <p role="alert" className="py-3 text-center text-destructive">The search failed: {error.message}</p>
          ) : patients?.length ? (
            patients.map((patient) => (
              <button
                key={patient.id}
                type="button"
                onClick={() => onSelect(patient)}
                className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 text-left hover:bg-accent"
              >
                <span className="flex items-center gap-2">
                  <User className="size-4 text-muted-foreground" />
                  <span className="font-semibold text-foreground">{patient.name}</span>
                  <span className="text-muted-foreground">{patient.patientNumber}</span>
                </span>
                <span className="text-muted-foreground">{patient.phone ?? 'No mobile'}</span>
              </button>
            ))
          ) : (
            <p className="py-3 text-center text-muted-foreground">
              {isSearching ? 'Searching…' : `No patient matches “${searchTerm}”. ${noMatchHint}`}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
