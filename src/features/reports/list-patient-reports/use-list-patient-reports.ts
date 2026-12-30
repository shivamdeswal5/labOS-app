'use client';

import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { askedOnceSince } from '@/lib/asked-once';
import { reportsQueryKeys } from '../reports.query-keys';
import { listPatientReports } from './list-patient-reports.service';

/** The latest `limit` reports. `openedAt`: see `useListReports`. */
export const useListPatientReports = (patientId: string, limit: number, openedAt?: number) =>
  useQuery({
    queryKey: reportsQueryKeys.listOfPatient(patientId, limit),
    queryFn: () => listPatientReports(patientId, { page: 1, limit }),
    enabled: askedOnceSince(openedAt),
    placeholderData: keepPreviousData,
  });
