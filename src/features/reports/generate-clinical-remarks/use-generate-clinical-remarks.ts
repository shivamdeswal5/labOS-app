'use client';

import { useMutation } from '@tanstack/react-query';
import type { GenerateClinicalRemarksRequest } from './generate-clinical-remarks.interface';
import { generateClinicalRemarks } from './generate-clinical-remarks.service';

/** Drafts remarks for the pathologist to review. Nothing is saved until they save the results. */
export function useGenerateClinicalRemarks(reportId: string) {
  return useMutation({
    mutationFn: (draft: GenerateClinicalRemarksRequest) => generateClinicalRemarks(reportId, draft),
  });
}
