import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type SavedPump = Database["public"]["Tables"]["saved_pumps"]["Row"];
type SavedPumpInsert = Database["public"]["Tables"]["saved_pumps"]["Insert"];
type SavedPumpUpdate = Database["public"]["Tables"]["saved_pumps"]["Update"];

export const SavedPumpsService = {
  /**
   * Get all saved pumps for a user
   */
  async getSavedPumps(userId: string): Promise<SavedPump[]> {
    const { data, error } = await supabase
      .from("saved_pumps")
      .select("*")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Check whether a pump is already saved
   */
  async isPumpSaved(userId: string, pumpId: string): Promise<SavedPump | null> {
    const { data, error } = await supabase
      .from("saved_pumps")
      .select("*")
      .eq("user_id", userId)
      .eq("pump_id", pumpId)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  /**
   * Save a pump
   */
  async savePump(values: SavedPumpInsert): Promise<SavedPump> {
    const { data, error } = await supabase
      .from("saved_pumps")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update a saved pump entry
   * (Mostly here for completeness/future-proofing)
   */
  async updateSavedPump(
    id: string,
    values: SavedPumpUpdate,
  ): Promise<SavedPump> {
    const { data, error } = await supabase
      .from("saved_pumps")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Remove by saved_pumps.id
   */
  async removeSavedPump(id: string): Promise<void> {
    const { error } = await supabase.from("saved_pumps").delete().eq("id", id);

    if (error) throw error;
  },

  /**
   * Remove using user + pump
   * Useful for bookmark toggle buttons
   */
  async unsavePump(userId: string, pumpId: string): Promise<void> {
    const { error } = await supabase
      .from("saved_pumps")
      .delete()
      .eq("user_id", userId)
      .eq("pump_id", pumpId);

    if (error) throw error;
  },
  async getSavedPumpById(id: string): Promise<SavedPump | null> {
    const { data, error } = await supabase
      .from("saved_pumps")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },
};
