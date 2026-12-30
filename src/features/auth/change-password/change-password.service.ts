import { supabaseBrowser } from '@/config/supabase-browser';
import { setPassword } from '../set-password/set-password.service';
import type { ChangePasswordRequest } from './change-password.interface';

/** Asks for the current password first: lab computers are often left signed in, and Supabase itself does not ask. */
export async function changePassword({ email, currentPassword, newPassword }: ChangePasswordRequest): Promise<void> {
  const { error } = await supabaseBrowser.auth.signInWithPassword({ email, password: currentPassword });
  if (error) throw new Error(error.code === 'invalid_credentials' ? 'Your current password is not right.' : error.message);
  await setPassword(newPassword);
}
