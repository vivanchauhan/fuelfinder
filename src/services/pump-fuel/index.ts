import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type PumpFuel = Database["public"]["Tables"]["pump_fuels"]["Row"];
type PumpFuelInsert = Database["public"]["Tables"]["pump_fuels"]["Insert"];
type PumpFuelUpdate = Database["public"]["Tables"]["pump_fuels"]["Update"];

export const PumpFuelService = {
  async getPumpFuels(pumpId: string): Promise<PumpFuel[]> {
    const { data, error } = await supabase
      .from("pump_fuels")
      .select("*")
      .eq("pump_id", pumpId);

    if (error) throw error;

    return data;
  },

  async addFuelToPump(values: PumpFuelInsert): Promise<PumpFuel> {
    const { data, error } = await supabase
      .from("pump_fuels")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async addFuelsToPump(values: PumpFuelInsert[]): Promise<PumpFuel[]> {
    const { data, error } = await supabase
      .from("pump_fuels")
      .insert(values)
      .select();

    if (error) throw error;

    return data;
  },

  async updatePumpFuel(id: string, values: PumpFuelUpdate): Promise<PumpFuel> {
    const { data, error } = await supabase
      .from("pump_fuels")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async removeFuelFromPump(id: string): Promise<void> {
    const { error } = await supabase.from("pump_fuels").delete().eq("id", id);

    if (error) throw error;
  },
  async getPumpFuelById(id: string): Promise<PumpFuel | null> {
    const { data, error } = await supabase
      .from("pump_fuels")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },
};
