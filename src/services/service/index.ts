import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type Service = Database["public"]["Tables"]["services"]["Row"];
type ServiceInsert = Database["public"]["Tables"]["services"]["Insert"];
type ServiceUpdate = Database["public"]["Tables"]["services"]["Update"];

export const ServiceService = {
  /**
   * Used in filters & Add Pump Wizard
   */
  async getServices(): Promise<Service[]> {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error) throw error;

    return data;
  },

  async getAllForAdmin(): Promise<Service[]> {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) throw error;

    return data;
  },

  /**
   * Future Service Details page
   */
  async getServiceBySlug(slug: string): Promise<Service | null> {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("slug", slug)
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Group services (Food, Payments, Washroom, etc.)
   */
  async getServicesByCategory(category: string): Promise<Service[]> {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("category", category)
      .eq("is_active", true)
      .order("display_order", { ascending: true });

    if (error) throw error;

    return data;
  },
  async getServiceById(id: string): Promise<Service | null> {
    const { data, error } = await supabase
      .from("services")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  async create(values: ServiceInsert): Promise<Service> {
    const { data, error } = await supabase
      .from("services")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async update(id: string, values: ServiceUpdate): Promise<Service> {
    const { data, error } = await supabase
      .from("services")
      .update({ ...values, updated_at: new Date().toISOString() })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from("services").delete().eq("id", id);

    if (error) throw error;
  },
};
