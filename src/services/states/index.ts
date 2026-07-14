import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type State = Database["public"]["Tables"]["states"]["Row"];
type StateInsert = Database["public"]["Tables"]["states"]["Insert"];
type StateUpdate = Database["public"]["Tables"]["states"]["Update"];

export const StatesService = {
  /**
   * Get all active states
   */
  async getStates(): Promise<State[]> {
    const { data, error } = await supabase
      .from("states")
      .select("*")
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) throw error;

    return data;
  },

  /**
   * Get states for a country
   */
  async getStatesByCountry(countryId: string): Promise<State[]> {
    const { data, error } = await supabase
      .from("states")
      .select("*")
      .eq("country_id", countryId)
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) throw error;

    return data;
  },

  /**
   * Get state by id
   */
  async getStateById(id: string): Promise<State | null> {
    const { data, error } = await supabase
      .from("states")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  /**
   * Get state by Code
   */
  async getStateByCode(code: string): Promise<State | null> {
    const { data, error } = await supabase
      .from("states")
      .select("*")
      .eq("code", code)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  /**
   * Create state
   */
  async createState(values: StateInsert): Promise<State> {
    const { data, error } = await supabase
      .from("states")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update state
   */
  async updateState(id: string, values: StateUpdate): Promise<State> {
    const { data, error } = await supabase
      .from("states")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Delete state
   */
  async deleteState(id: string): Promise<void> {
    const { error } = await supabase.from("states").delete().eq("id", id);

    if (error) throw error;
  },
};
