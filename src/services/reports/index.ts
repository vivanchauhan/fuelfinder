import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type Report = Database["public"]["Tables"]["reports"]["Row"];
type ReportInsert = Database["public"]["Tables"]["reports"]["Insert"];
type ReportUpdate = Database["public"]["Tables"]["reports"]["Update"];

export const ReportsService = {
  /**
   * Get all reports for a pump
   */
  async getPumpReports(pumpId: string): Promise<Report[]> {
    const { data, error } = await supabase
      .from("reports")
      .select("*")
      .eq("pump_id", pumpId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Get reports created by a user
   */
  async getUserReports(userId: string): Promise<Report[]> {
    const { data, error } = await supabase
      .from("reports")
      .select("*")
      .eq("reported_by", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Get a single report
   */
  async getReportById(id: string): Promise<Report | null> {
    const { data, error } = await supabase
      .from("reports")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  /**
   * Create report
   */
  async createReport(values: ReportInsert): Promise<Report> {
    const { data, error } = await supabase
      .from("reports")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update report
   */
  async updateReport(id: string, values: ReportUpdate): Promise<Report> {
    const { data, error } = await supabase
      .from("reports")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Delete report
   */
  async deleteReport(id: string): Promise<void> {
    const { error } = await supabase.from("reports").delete().eq("id", id);

    if (error) throw error;
  },
};
