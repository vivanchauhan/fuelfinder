import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type FuelAvailabilityVote =
  Database["public"]["Tables"]["fuel_availability_votes"]["Row"];

type FuelAvailabilityVoteInsert =
  Database["public"]["Tables"]["fuel_availability_votes"]["Insert"];

type FuelAvailabilityVoteUpdate =
  Database["public"]["Tables"]["fuel_availability_votes"]["Update"];

export const FuelAvailabilityVotesService = {
  /**
   * Get all votes for a pump
   */
  async getVotesByPump(pumpId: string): Promise<FuelAvailabilityVote[]> {
    const { data, error } = await supabase
      .from("fuel_availability_votes")
      .select("*")
      .eq("pump_id", pumpId);

    if (error) throw error;

    return data;
  },

  /**
   * Get current user's vote for a fuel at a pump
   */
  async getUserVoteForFuel(
    userId: string,
    pumpId: string,
    fuelTypeId: string,
  ): Promise<FuelAvailabilityVote | null> {
    const { data, error } = await supabase
      .from("fuel_availability_votes")
      .select("*")
      .eq("user_id", userId)
      .eq("pump_id", pumpId)
      .eq("fuel_type_id", fuelTypeId)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  /**
   * Cast a vote
   */
  async createVote(
    values: FuelAvailabilityVoteInsert,
  ): Promise<FuelAvailabilityVote> {
    const { data, error } = await supabase
      .from("fuel_availability_votes")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update an existing vote
   */
  async updateVote(
    id: string,
    values: FuelAvailabilityVoteUpdate,
  ): Promise<FuelAvailabilityVote> {
    const { data, error } = await supabase
      .from("fuel_availability_votes")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Remove a vote by id
   */
  async removeVote(id: string): Promise<void> {
    const { error } = await supabase
      .from("fuel_availability_votes")
      .delete()
      .eq("id", id);

    if (error) throw error;
  },

  /**
   * Remove a vote without knowing its id
   */
  async removeVoteByUser(
    userId: string,
    pumpId: string,
    fuelTypeId: string,
  ): Promise<void> {
    const { error } = await supabase
      .from("fuel_availability_votes")
      .delete()
      .eq("user_id", userId)
      .eq("pump_id", pumpId)
      .eq("fuel_type_id", fuelTypeId);

    if (error) throw error;
  },
  async getVoteById(id: string): Promise<FuelAvailabilityVote | null> {
    const { data, error } = await supabase
      .from("fuel_availability_votes")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },
};
