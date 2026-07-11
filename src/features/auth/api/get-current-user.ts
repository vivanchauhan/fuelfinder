import { supabase } from "@/lib/supabase/browser";
import { AppUser } from "@/contexts/auth-context";

export async function getCurrentUser(userId: string) {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("id", userId)
    .single();

  if (error) {
    throw error;
  }

  return data as AppUser;
}
