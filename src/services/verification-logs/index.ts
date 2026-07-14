import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type VerificationLog = Database["public"]["Tables"]["verification_logs"]["Row"];

type VerificationLogInsert =
  Database["public"]["Tables"]["verification_logs"]["Insert"];

type VerificationLogUpdate =
  Database["public"]["Tables"]["verification_logs"]["Update"];

export const VerificationLogsService = {
  /**
   * Get all verification logs
   */
  async getVerificationLogs(): Promise<VerificationLog[]> {
    const { data, error } = await supabase
      .from("verification_logs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Get logs for a pump
   */
  async getPumpVerificationLogs(pumpId: string): Promise<VerificationLog[]> {
    const { data, error } = await supabase
      .from("verification_logs")
      .select("*")
      .eq("pump_id", pumpId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Get logs created by an admin
   */
  async getAdminVerificationLogs(adminId: string): Promise<VerificationLog[]> {
    const { data, error } = await supabase
      .from("verification_logs")
      .select("*")
      .eq("admin_id", adminId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Get verification log by id
   */
  async getVerificationLogById(id: string): Promise<VerificationLog | null> {
    const { data, error } = await supabase
      .from("verification_logs")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  /**
   * Create verification log
   */
  async createVerificationLog(
    values: VerificationLogInsert,
  ): Promise<VerificationLog> {
    const { data, error } = await supabase
      .from("verification_logs")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update verification log
   */
  async updateVerificationLog(
    id: string,
    values: VerificationLogUpdate,
  ): Promise<VerificationLog> {
    const { data, error } = await supabase
      .from("verification_logs")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Delete verification log
   */
  async deleteVerificationLog(id: string): Promise<void> {
    const { error } = await supabase
      .from("verification_logs")
      .delete()
      .eq("id", id);

    if (error) throw error;
  },
};
