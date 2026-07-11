import { supabase } from "@/lib/supabase/browser";

export async function signOut() {
  const { error } = await supabase.auth.signOut();

  if (error) throw error;
}
