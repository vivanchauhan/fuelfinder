import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type Pump = Database["public"]["Tables"]["pumps"]["Row"];

export const PumpService = {
  /**
   * Used on the Explore page
   */
  async getExplorePumps(): Promise<Pump[]> {
    const { data, error } = await supabase
      .from("pumps")
      .select("*")
      .eq("is_active", true)
      .eq("status", "approved")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Used on /pumps/[slug]
   */
  async getBySlug(slug: string): Promise<Pump | null> {
    const { data, error } = await supabase
      .from("pumps")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Used inside Dashboard
   */
  async getMyPumps(userId: string): Promise<Pump[]> {
    const { data, error } = await supabase
      .from("pumps")
      .select("*")
      .eq("added_by", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Add Pump Wizard
   */
  async create(
    pump: Database["public"]["Tables"]["pumps"]["Insert"],
  ): Promise<Pump> {
    const { data, error } = await supabase
      .from("pumps")
      .insert(pump)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Edit Pump
   */
  async update(
    id: string,
    pump: Database["public"]["Tables"]["pumps"]["Update"],
  ): Promise<Pump> {
    const { data, error } = await supabase
      .from("pumps")
      .update(pump)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Dashboard delete
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from("pumps").delete().eq("id", id);

    if (error) throw error;
  },
  async getById(id: string): Promise<Pump | null> {
    const { data, error } = await supabase
      .from("pumps")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },
};
