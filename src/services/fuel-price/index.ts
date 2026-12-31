import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type FuelPrice = Database["public"]["Tables"]["fuel_prices"]["Row"];
type FuelPriceInsert = Database["public"]["Tables"]["fuel_prices"]["Insert"];

export const FuelPriceService = {
  /**
   * Used on Pump Details page
   * Fetch all prices for one company in one state.
   */
  async getCompanyPrices(
    companyId: string,
    stateId: string,
  ): Promise<FuelPrice[]> {
    const { data, error } = await supabase
      .from("fuel_prices")
      .select("*")
      .eq("company_id", companyId)
      .eq("state_id", stateId)
      .order("effective_from", { ascending: false });

    if (error) throw error;

    return data;
  },

  async getAllForAdmin(): Promise<FuelPrice[]> {
    const { data, error } = await supabase
      .from("fuel_prices")
      .select("*")
      .order("effective_from", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Fetch a single fuel price.
   */
  async getFuelPrice(
    companyId: string,
    stateId: string,
    fuelTypeId: string,
  ): Promise<FuelPrice | null> {
    const { data, error } = await supabase
      .from("fuel_prices")
      .select("*")
      .eq("company_id", companyId)
      .eq("state_id", stateId)
      .eq("fuel_type_id", fuelTypeId)
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Admin only
   */
  async createFuelPrice(values: FuelPriceInsert): Promise<FuelPrice> {
    const { data, error } = await supabase
      .from("fuel_prices")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async updateFuelPrice(
    id: string,
    values: Database["public"]["Tables"]["fuel_prices"]["Update"],
  ): Promise<FuelPrice> {
    const { data, error } = await supabase
      .from("fuel_prices")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async deleteFuelPrice(id: string): Promise<void> {
    const { error } = await supabase
      .from("fuel_prices")
      .delete()
      .eq("id", id);

    if (error) throw error;
  },

  async getFuelPriceById(id: string): Promise<FuelPrice | null> {
    const { data, error } = await supabase
      .from("fuel_prices")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },
};
