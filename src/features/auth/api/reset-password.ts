import { supabase } from "@/lib/supabase/browser";
import { siteConfig } from "@/config/site";

export async function resetPassword(email: string) {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${siteConfig.url}/auth/callback?next=/reset-password`,
  });

  if (error) {
    throw error;
  }
}
