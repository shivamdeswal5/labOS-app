import { supabaseBrowser } from '@/config/supabase-browser';

/** Sets the password of the signed-in account (reached through an invite or a password-reset link). */
export async function setPassword(password: string): Promise<void> {
  const { error } = await supabaseBrowser.auth.updateUser({ password });
  if (error) throw new Error(error.message);
}
