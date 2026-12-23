import { supabaseBrowser } from '@/config/supabase-browser';

export async function signOut(): Promise<void> {
  const { error } = await supabaseBrowser.auth.signOut();
  if (error) throw new Error(error.message);
}
