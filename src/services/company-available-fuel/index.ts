import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type CompanyAvailableFuel =
  Database["public"]["Tables"]["company_available_fuels"]["Row"];

export type CompanyAvailableFuelWithRelations = CompanyAvailableFuel & {
  fuel_type: Database["public"]["Tables"]["fuel_types"]["Row"] & {
    fuel_category: Database["public"]["Tables"]["fuel_categories"]["Row"];
  };
};

type CompanyAvailableFuelInsert =
  Database["public"]["Tables"]["company_available_fuels"]["Insert"];

type CompanyAvailableFuelUpdate =
  Database["public"]["Tables"]["company_available_fuels"]["Update"];

export const CompanyAvailableFuelService = {
  async getCompanyAvailableFuels(
    companyId: string,
  ): Promise<CompanyAvailableFuelWithRelations[]> {
    const { data, error } = await supabase
      .from("company_available_fuels")
      .select(
        `
  *,
  fuel_type:fuel_types(
    *,
    fuel_category:fuel_categories(*)
  )
`,
      )
      .eq("company_id", companyId)
      .eq("is_active", true);

    if (error) throw error;

    return data;
  },

  async getFeaturedCompanyFuels(
    companyId: string,
  ): Promise<CompanyAvailableFuelWithRelations[]> {
    const { data, error } = await supabase
      .from("company_available_fuels")
      .select(
        `
  *,
  fuel_type:fuel_types(
    *,
    fuel_category:fuel_categories(*)
  )
`,
      )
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
  ): Promise<CompanyAvailableFuelWithRelations | null> {
    const { data, error } = await supabase
      .from("company_available_fuels")
      .select(
        `
      *,
      fuel_type:fuel_types(
        *,
        fuel_category:fuel_categories(*)
      )
    `,
      )
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },
};
