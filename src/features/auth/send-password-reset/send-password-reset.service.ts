import { supabaseBrowser } from '@/config/supabase-browser';

/** Emails a link that signs the user in through /auth/callback and opens the page where they choose a new password. */
export async function sendPasswordReset(email: string): Promise<void> {
  const { error } = await supabaseBrowser.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/auth/callback?next=/auth/set-password`,
  });
  if (error) throw new Error(error.message);
}
