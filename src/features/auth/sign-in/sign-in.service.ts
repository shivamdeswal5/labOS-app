import { supabaseBrowser } from '@/config/supabase-browser';
import type { SignInCredentials } from './sign-in.interface';

export async function signIn({ email, password }: SignInCredentials) {
  const { data, error } = await supabaseBrowser.auth.signInWithPassword({ email, password });
  if (error) throw new Error(error.message);
  return data;
}
