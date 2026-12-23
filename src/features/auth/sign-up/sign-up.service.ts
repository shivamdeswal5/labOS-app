import { supabaseBrowser } from '@/config/supabase-browser';
import type { SignUpDetails, SignUpResult } from './sign-up.interface';

/**
 * Creates the auth user only. The lab is created in onboarding, where the owner enters the real name, address and
 * phone, so nothing placeholder is ever stored or printed.
 */
export async function signUp({ email, password, ownerFullName }: SignUpDetails): Promise<SignUpResult> {
  const { data, error } = await supabaseBrowser.auth.signUp({
    email,
    password,
    options: { data: { full_name: ownerFullName } },
  });

  if (error) {
    if (error.message?.toLowerCase().includes('rate limit')) {
      throw new Error('Too many sign-up attempts. Please wait a few minutes and try again.');
    }
    throw new Error(error.message);
  }

  // With email-enumeration protection, an existing user comes back with no identities and no error.
  if (data.user && (!data.user.identities || data.user.identities.length === 0)) {
    throw new Error('An account with this email already exists. Please sign in instead.');
  }

  return { requiresEmailConfirmation: !data.session };
}
