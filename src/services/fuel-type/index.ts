import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type FuelType = Database["public"]["Tables"]["fuel_types"]["Row"];

export const FuelTypeService = {
  /**
   * Used for filters, Add Pump Wizard, etc.
   */
  async getFuelTypes(): Promise<FuelType[]> {
    const { data, error } = await supabase
      .from("fuel_types")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error) throw error;

    return data;
  },

  /**
   * Fuel details page (future)
   */
  async getFuelTypeBySlug(slug: string): Promise<FuelType | null> {
    const { data, error } = await supabase
      .from("fuel_types")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Premium fuels only
   */
  async getPremiumFuelTypes(): Promise<FuelType[]> {
    const { data, error } = await supabase
      .from("fuel_types")
      .select("*")
      .eq("is_active", true)
      .eq("is_premium", true)
      .order("display_order");

    if (error) throw error;

    return data;
  },
  async getFuelTypeById(id: string): Promise<FuelType | null> {
    const { data, error } = await supabase
      .from("fuel_types")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },
};
