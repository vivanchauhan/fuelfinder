import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type PumpAmenity = Database["public"]["Tables"]["pump_services"]["Row"];
type PumpAmenityInsert =
  Database["public"]["Tables"]["pump_services"]["Insert"];
type PumpAmenityUpdate =
  Database["public"]["Tables"]["pump_services"]["Update"];

export const PumpAmenityService = {
  async getPumpAmenities(pumpId: string): Promise<PumpAmenity[]> {
    const { data, error } = await supabase
      .from("pump_services")
      .select("*")
      .eq("pump_id", pumpId);

    if (error) throw error;

    return data;
  },

  async addAmenityToPump(values: PumpAmenityInsert): Promise<PumpAmenity> {
    const { data, error } = await supabase
      .from("pump_services")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async addAmenitiesToPump(
    values: PumpAmenityInsert[],
  ): Promise<PumpAmenity[]> {
    const { data, error } = await supabase
      .from("pump_services")
      .insert(values)
      .select();

    if (error) throw error;

    return data;
  },

  async updatePumpAmenity(
    id: string,
    values: PumpAmenityUpdate,
  ): Promise<PumpAmenity> {
    const { data, error } = await supabase
      .from("pump_services")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async removeAmenityFromPump(id: string): Promise<void> {
    const { error } = await supabase
      .from("pump_services")
      .delete()
      .eq("id", id);

    if (error) throw error;
  },
  async getPumpAmenityById(id: string): Promise<PumpAmenity | null> {
    const { data, error } = await supabase
      .from("pump_services")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },
};
