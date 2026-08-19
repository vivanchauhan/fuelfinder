import { supabase } from "@/lib/supabase/browser";

export const AdminService = {
  /**
   * Approve a pump.
   *
   * Database status:
   * pending -> verified
   */
  async approvePump(pumpId: string) {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) throw authError;

    if (!user) {
      throw new Error("You must be logged in.");
    }

    const { data: pump, error: pumpError } = await supabase
      .from("pumps")
      .update({
        status: "verified",
        is_active: true,
      })
      .eq("id", pumpId)
      .select()
      .single();

    if (pumpError) throw pumpError;

    const { error: logError } = await supabase
      .from("verification_logs")
      .insert({
        pump_id: pumpId,
        admin_id: user.id,
        action: "approved",
        notes: null,
      });

    if (logError) throw logError;

    return pump;
  },

  /**
   * Reject a pump.
   *
   * Database status:
   * pending -> hidden
   */
  async rejectPump(pumpId: string, notes: string) {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      throw new Error("You must be logged in.");
    }

    const { data: pump, error: pumpError } = await supabase
      .from("pumps")
      .update({
        status: "hidden",
        is_active: false,
      })
      .eq("id", pumpId)
      .select()
      .single();

    if (pumpError) throw pumpError;

    const { error: logError } = await supabase
      .from("verification_logs")
      .insert({
        pump_id: pumpId,
        admin_id: user.id,
        action: "rejected",
        notes: notes.trim() || null,
      });

    if (logError) throw logError;

    return pump;
  },
};
