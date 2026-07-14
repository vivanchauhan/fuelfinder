import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type Country = Database["public"]["Tables"]["countries"]["Row"];
type CountryInsert = Database["public"]["Tables"]["countries"]["Insert"];
type CountryUpdate = Database["public"]["Tables"]["countries"]["Update"];

export const CountriesService = {
  /**
   * Get all active countries
   */
  async getCountries(): Promise<Country[]> {
    const { data, error } = await supabase
      .from("countries")
      .select("*")
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) throw error;

    return data;
  },

  /**
   * Get country by id
   */
  async getCountryById(id: string): Promise<Country | null> {
    const { data, error } = await supabase
      .from("countries")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  /**
   * Get country by ISO code
   */
  async getCountryByIsoCode(isoCode: string): Promise<Country | null> {
    const { data, error } = await supabase
      .from("countries")
      .select("*")
      .eq("iso_code", isoCode)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  /**
   * Create country
   */
  async createCountry(values: CountryInsert): Promise<Country> {
    const { data, error } = await supabase
      .from("countries")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update country
   */
  async updateCountry(id: string, values: CountryUpdate): Promise<Country> {
    const { data, error } = await supabase
      .from("countries")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Delete country
   */
  async deleteCountry(id: string): Promise<void> {
    const { error } = await supabase.from("countries").delete().eq("id", id);

    if (error) throw error;
  },
};
