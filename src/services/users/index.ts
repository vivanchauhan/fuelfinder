import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";

type User = Database["public"]["Tables"]["users"]["Row"];
type UserInsert = Database["public"]["Tables"]["users"]["Insert"];
type UserUpdate = Database["public"]["Tables"]["users"]["Update"];

export const UsersService = {
  /**
   * Get all users
   */
  async getUsers(): Promise<User[]> {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .order("display_name", { ascending: true });

    if (error) throw error;

    return data;
  },

  /**
   * Get user by id
   */
  async getUserById(id: string): Promise<User | null> {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  /**
   * Get user by username
   */
  async getUserByUsername(username: string): Promise<User | null> {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("username", username)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  /**
   * Get user by email
   */
  async getUserByEmail(email: string): Promise<User | null> {
    const { data, error } = await supabase
      .from("users")
      .select("*")
      .eq("email", email)
      .maybeSingle();

    if (error) throw error;

    return data;
  },
  /**
   * Get current logged-in user's profile
   */
  async getCurrentUser(): Promise<User | null> {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    // Explicitly reference UsersService to avoid context binding issues
    return UsersService.getUserById(user.id);
  },

  /**
   * Create user profile
   */
  async createUser(values: UserInsert): Promise<User> {
    const { data, error } = await supabase
      .from("users")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Update profile
   */
  async updateUser(id: string, values: UserUpdate): Promise<User> {
    const { data, error } = await supabase
      .from("users")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Delete user
   */
  async deleteUser(id: string): Promise<void> {
    const { error } = await supabase.from("users").delete().eq("id", id);

    if (error) throw error;
  },
};
