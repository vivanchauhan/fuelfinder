import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type Edit = Database["public"]["Tables"]["edits"]["Row"];
type EditInsert = Database["public"]["Tables"]["edits"]["Insert"];
type EditUpdate = Database["public"]["Tables"]["edits"]["Update"];

export const EditsService = {
  /**
   * Get all edits
   */
  async getEdits(): Promise<Edit[]> {
    const { data, error } = await supabase
      .from("edits")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Get edits for a pump
   */
  async getPumpEdits(pumpId: string): Promise<Edit[]> {
    const { data, error } = await supabase
      .from("edits")
      .select("*")
      .eq("pump_id", pumpId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Get edits submitted by a user
   */
  async getUserEdits(userId: string): Promise<Edit[]> {
    const { data, error } = await supabase
      .from("edits")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Get pending edits
   */
  async getPendingEdits(): Promise<Edit[]> {
    const { data, error } = await supabase
      .from("edits")
      .select("*")
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Get edit by id
   */
  async getEditById(id: string): Promise<Edit | null> {
    const { data, error } = await supabase
      .from("edits")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  /**
   * Submit an edit
   */
  async createEdit(values: EditInsert): Promise<Edit> {
    const { data, error } = await supabase
      .from("edits")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update edit
   */
  async updateEdit(id: string, values: EditUpdate): Promise<Edit> {
    const { data, error } = await supabase
      .from("edits")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Approve edit
   */
  async approveEdit(id: string, reviewerId: string): Promise<Edit> {
    const { data, error } = await supabase
      .from("edits")
      .update({
        status: "approved",
        reviewed_by: reviewerId,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Reject edit
   */
  async rejectEdit(id: string, reviewerId: string): Promise<Edit> {
    const { data, error } = await supabase
      .from("edits")
      .update({
        status: "rejected",
        reviewed_by: reviewerId,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Delete edit
   */
  async deleteEdit(id: string): Promise<void> {
    const { error } = await supabase.from("edits").delete().eq("id", id);

    if (error) throw error;
  },
};
