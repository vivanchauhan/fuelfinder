import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";
import { STORAGE_BUCKETS } from "@/lib/supabase/buckets";

type Photo = Database["public"]["Tables"]["photos"]["Row"];
type PhotoInsert = Database["public"]["Tables"]["photos"]["Insert"];
type PhotoUpdate = Database["public"]["Tables"]["photos"]["Update"];

const BUCKET = STORAGE_BUCKETS.PUMP_IMAGES;

export const PhotosService = {
  /**
   * Get all approved photos for a pump
   */
  async getPumpPhotos(pumpId: string): Promise<Photo[]> {
    const { data, error } = await supabase
      .from("photos")
      .select("*")
      .eq("pump_id", pumpId)
      // .eq("approved", true) delete this after testing, we want to show all photos for now
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Get cover photo
   */
  async getCoverPhoto(pumpId: string): Promise<Photo | null> {
    const { data, error } = await supabase
      .from("photos")
      .select("*")
      .eq("pump_id", pumpId)
      .eq("is_cover", true)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  /**
   * Upload image to Supabase Storage
   */
  async uploadFile(
    path: string,
    file: File,
    onComplete?: () => void,
  ): Promise<string> {
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, {
      upsert: false,
    });

    if (error) throw error;

    onComplete?.();

    return path;
  },

  /**
   * Save photo metadata
   */
  async createPhoto(values: PhotoInsert): Promise<Photo> {
    const { data, error } = await supabase
      .from("photos")
      .insert(values)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async createPhotos(values: PhotoInsert[]): Promise<Photo[]> {
    const { data, error } = await supabase
      .from("photos")
      .insert(values)
      .select();

    if (error) throw error;

    return data;
  },

  /**
   * Update photo metadata
   */
  async updatePhoto(id: string, values: PhotoUpdate): Promise<Photo> {
    const { data, error } = await supabase
      .from("photos")
      .update(values)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Delete DB record
   */
  async deletePhoto(id: string): Promise<void> {
    const { error } = await supabase.from("photos").delete().eq("id", id);

    if (error) throw error;
  },

  /**
   * Delete Storage object
   */
  async deleteFile(path: string): Promise<void> {
    const { error } = await supabase.storage.from(BUCKET).remove([path]);

    if (error) throw error;
  },

  /**
   * Public URL
   */
  getPhotoUrl(path: string): string {
    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);

    return data.publicUrl;
  },
  async getPhotoById(id: string): Promise<Photo | null> {
    const { data, error } = await supabase
      .from("photos")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },
};
