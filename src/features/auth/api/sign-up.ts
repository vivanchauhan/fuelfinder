import { supabase } from "@/lib/supabase/browser";
import { siteConfig } from "@/config/site";
import type { RegisterFormValues } from "../validation/register.schema";

export async function signUp({
  displayName,
  email,
  password,
}: RegisterFormValues) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${siteConfig.url}/auth/callback?next=/dashboard`,
      data: {
        full_name: displayName,
      },
    },
  });

  if (error) throw error;

  return data;
}
