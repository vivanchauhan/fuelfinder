import { supabase } from "@/lib/supabase/browser";

interface UpdateProfileInput {
  displayName: string;
  bio?: string;
}

export async function updateProfile({ displayName, bio }: UpdateProfileInput) {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("User not found");
  }

  const { error } = await supabase
    .from("users")
    .update({
      display_name: displayName,
      bio,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) throw error;
}
