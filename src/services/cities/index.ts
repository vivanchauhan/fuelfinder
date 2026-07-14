import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type City = Database["public"]["Tables"]["cities"]["Row"];
type CityInsert = Database["public"]["Tables"]["cities"]["Insert"];
type CityUpdate = Database["public"]["Tables"]["cities"]["Update"];

export const CitiesService = {
  /**
   * Get all active cities
   */
  async getCities(): Promise<City[]> {
    const { data, error } = await supabase
      .from("cities")
      .select("*")
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) throw error;

    return data;
  },

  /**
   * Get all cities in a state
   */
  async getCitiesByState(stateId: string): Promise<City[]> {
    const { data, error } = await supabase
      .from("cities")
      .select("*")
      .eq("state_id", stateId)
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) throw error;

    return data;
  },

  /**
   * Get all cities in a country
   */
  async getCitiesByCountry(countryId: string): Promise<City[]> {
    const { data, error } = await supabase
      .from("cities")
      .select("*")
      .eq("country_id", countryId)
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) throw error;

    return data;
  },

  /**
   * Get city by id
   */
  async getCityById(id: string): Promise<City | null> {
    const { data, error } = await supabase
      .from("cities")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  /**
   * Create city
   */
  async createCity(values: CityInsert): Promise<City> {
    const { data, error } = await supabase
      .from("cities")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update city
   */
  async updateCity(id: string, values: CityUpdate): Promise<City> {
    const { data, error } = await supabase
      .from("cities")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Delete city
   */
  async deleteCity(id: string): Promise<void> {
    const { error } = await supabase.from("cities").delete().eq("id", id);

    if (error) throw error;
  },
};
