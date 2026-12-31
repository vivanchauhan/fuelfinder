import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type Company = Database["public"]["Tables"]["companies"]["Row"];
type CompanyInsert = Database["public"]["Tables"]["companies"]["Insert"];
type CompanyUpdate = Database["public"]["Tables"]["companies"]["Update"];

export const CompanyService = {
  async getAll(): Promise<Company[]> {
    const { data, error } = await supabase
      .from("companies")
      .select("*")
      .order("name", { ascending: true });

    if (error) throw error;

    return data;
  },

  async getActive(): Promise<Company[]> {
    const { data, error } = await supabase
      .from("companies")
      .select("*")
      .eq("is_active", true)
      .order("name", { ascending: true });

    if (error) throw error;

    return data;
  },

  async getBySlug(slug: string): Promise<Company | null> {
    const { data, error } = await supabase
      .from("companies")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error) throw error;

    return data;
  },
  async getById(id: string): Promise<Company | null> {
    const { data, error } = await supabase
      .from("companies")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  async create(values: CompanyInsert): Promise<Company> {
    const { data, error } = await supabase
      .from("companies")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async update(id: string, values: CompanyUpdate): Promise<Company> {
    const { data, error } = await supabase
      .from("companies")
      .update({ ...values, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from("companies").delete().eq("id", id);

    if (error) throw error;
  },
};
