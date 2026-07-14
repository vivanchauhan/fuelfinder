import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type Company = Database["public"]["Tables"]["companies"]["Row"];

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
};
