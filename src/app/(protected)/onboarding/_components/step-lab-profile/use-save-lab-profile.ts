'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { StatusCodes } from 'http-status-codes';
import { ApiError } from '@/config/api-client';
import { supabaseBrowser } from '@/config/supabase-browser';
import { createLab } from '@/features/labs/create-lab/create-lab.service';
import { getProfile } from '@/features/labs/get-profile/get-profile.service';
import { updateLab } from '@/features/labs/update-lab/update-lab.service';
import { labsQueryKeys } from '@/features/labs/labs.query-keys';
import { toPhoneNumbers } from '@/lib/lab-phone-numbers';
import type { LabProfileStepValues } from './step-lab-profile.schema';

/** Set by the sign-up page from the plan chosen on the marketing site. */
const PLAN_KEY = 'pathiq_selected_plan';
const BILLING_CYCLE_KEY = 'pathiq_selected_billing';

/** The owner's name is printed as the report signatory, so it must not be guessed. */
async function getOwnerFullName(): Promise<string> {
  const { data } = await supabaseBrowser.auth.getUser();
  const fullName: unknown = data.user?.user_metadata?.full_name;
  if (typeof fullName !== 'string' || !fullName.trim()) {
    throw new Error('Your account has no full name. Please sign out and sign up again.');
  }
  return fullName;
}

/** Creates the lab the first time and updates it when the owner comes back to this step. */
async function saveLabProfile({ phoneNumbers, tagline, footerNote, ...values }: LabProfileStepValues): Promise<void> {
  const ownerFullName = await getOwnerFullName();
  const lab = {
    ...values,
    phoneNumbers: toPhoneNumbers(phoneNumbers),
    tagline: tagline || null,
    footerNote: footerNote || null,
  };

  if ((await getProfile())?.labId) {
    await updateLab(lab);
    return;
  }

  try {
    await createLab({
      ...lab,
      ownerFullName,
      planSlug: sessionStorage.getItem(PLAN_KEY) ?? 'STARTER',
      billingCycle: sessionStorage.getItem(BILLING_CYCLE_KEY) ?? 'MONTHLY',
    });
    sessionStorage.removeItem(PLAN_KEY);
    sessionStorage.removeItem(BILLING_CYCLE_KEY);
  } catch (error) {
    // Created meanwhile, for example by a double click: update it instead. Any other failure is shown.
    if (!(error instanceof ApiError && error.statusCode === StatusCodes.CONFLICT)) throw error;
    await updateLab(lab);
  }
}

export function useSaveLabProfile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: saveLabProfile,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: labsQueryKeys.all }),
  });
}
