import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type CompanyAvailableFuel =
  Database["public"]["Tables"]["company_available_fuels"]["Row"];

type CompanyAvailableFuelInsert =
  Database["public"]["Tables"]["company_available_fuels"]["Insert"];

type CompanyAvailableFuelUpdate =
  Database["public"]["Tables"]["company_available_fuels"]["Update"];

export const CompanyAvailableFuelService = {
  async getCompanyAvailableFuels(
    companyId: string,
  ): Promise<CompanyAvailableFuel[]> {
    const { data, error } = await supabase
      .from("company_available_fuels")
      .select("*")
      .eq("company_id", companyId)
      .eq("is_active", true);

    if (error) throw error;

    return data;
  },

  async getFeaturedCompanyFuels(
    companyId: string,
  ): Promise<CompanyAvailableFuel[]> {
    const { data, error } = await supabase
      .from("company_available_fuels")
      .select("*")
      .eq("company_id", companyId)
      .eq("is_active", true)
      .eq("is_featured", true);

    if (error) throw error;

    return data;
  },

  async addFuelToCompany(
    values: CompanyAvailableFuelInsert,
  ): Promise<CompanyAvailableFuel> {
    const { data, error } = await supabase
      .from("company_available_fuels")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async updateCompanyFuel(
    id: string,
    values: CompanyAvailableFuelUpdate,
  ): Promise<CompanyAvailableFuel> {
    const { data, error } = await supabase
      .from("company_available_fuels")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async removeFuelFromCompany(id: string): Promise<void> {
    const { error } = await supabase
      .from("company_available_fuels")
      .delete()
      .eq("id", id);

    if (error) throw error;
  },
  async getCompanyAvailableFuelById(
    id: string,
  ): Promise<CompanyAvailableFuel | null> {
    const { data, error } = await supabase
      .from("company_available_fuels")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },
};
