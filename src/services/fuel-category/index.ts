import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type FuelCategory = Database["public"]["Tables"]["fuel_categories"]["Row"];

type FuelCategoryInsert =
  Database["public"]["Tables"]["fuel_categories"]["Insert"];

type FuelCategoryUpdate =
  Database["public"]["Tables"]["fuel_categories"]["Update"];

export const FuelCategoryService = {
  async getFuelCategories(): Promise<FuelCategory[]> {
    const { data, error } = await supabase
      .from("fuel_categories")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) throw error;

    return data;
  },

  async getFuelCategoryBySlug(slug: string): Promise<FuelCategory | null> {
    const { data, error } = await supabase
      .from("fuel_categories")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error) throw error;

    return data;
  },

  async createFuelCategory(values: FuelCategoryInsert): Promise<FuelCategory> {
    const { data, error } = await supabase
      .from("fuel_categories")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async updateFuelCategory(
    id: string,
    values: FuelCategoryUpdate,
  ): Promise<FuelCategory> {
    const { data, error } = await supabase
      .from("fuel_categories")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async deleteFuelCategory(id: string): Promise<void> {
    const { error } = await supabase
      .from("fuel_categories")
      .delete()
      .eq("id", id);

    if (error) throw error;
  },
  async getFuelCategoryById(id: string): Promise<FuelCategory | null> {
    const { data, error } = await supabase
      .from("fuel_categories")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },
};
