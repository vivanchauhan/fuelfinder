import { supabase } from "@/lib/supabase/browser";

import type { LoginFormValues } from "../validation/login.schema";

export async function signIn({ email, password }: LoginFormValues) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    throw error;
  }

  return data;
}
