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
  /**
   * Get all reports for admin.
   *
   * Includes:
   * - Reported pump
   * - User who created the report
   * - User/admin who resolved the report
   */
  async getAdminReports() {
    const { data, error } = await supabase
      .from("reports")
      .select(
        `
      *,
      pump:pumps!reports_pump_id_fkey (
        id,
        name,
        address,
        status
      ),
      reporter:users!reports_reported_by_fkey (
        id,
        display_name,
        username,
        email
      ),
      resolver:users!reports_resolved_by_fkey (
        id,
        display_name,
        username,
        email
      )
    `,
      )
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Get a single report with full admin details.
   */
  async getAdminReportById(id: string) {
    const { data, error } = await supabase
      .from("reports")
      .select(
        `
      *,
      pump:pumps!reports_pump_id_fkey (
        id,
        name,
        address,
        status,
        latitude,
        longitude
      ),
      reporter:users!reports_reported_by_fkey (
        id,
        display_name,
        username,
        email
      ),
      resolver:users!reports_resolved_by_fkey (
        id,
        display_name,
        username,
        email
      )
    `,
      )
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },
  /**
   * Get all reports
   */
  async getReports(): Promise<Report[]> {
    const { data, error } = await supabase
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },
};
