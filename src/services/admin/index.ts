import { supabase } from "@/lib/supabase/browser";

import { PhotosService } from "../photos";

export const AdminService = {
  async approvePump(pumpId: string) {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) throw authError;

    if (!user) {
      throw new Error("You must be logged in.");
    }

    const { data: pump, error: pumpError } = await supabase
      .from("pumps")
      .update({
        status: "verified",
        is_active: true,
        verified_at: new Date().toISOString(),
        verified_by: user.id,
        updated_at: new Date().toISOString(),
      })
      .eq("id", pumpId)
      .select()
      .single();

    if (pumpError) throw pumpError;

    const { error: logError } = await supabase
      .from("verification_logs")
      .insert({
        pump_id: pumpId,
        admin_id: user.id,
        action: "approved",
        notes: null,
      });

    if (logError) throw logError;

    return pump;
  },

  async rejectPump(pumpId: string, notes: string) {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) throw authError;

    if (!user) {
      throw new Error("You must be logged in.");
    }

    const { data: pump, error: pumpError } = await supabase
      .from("pumps")
      .update({
        status: "hidden",
        is_active: false,
        updated_at: new Date().toISOString(),
      })
      .eq("id", pumpId)
      .select()
      .single();

    if (pumpError) throw pumpError;

    const { error: logError } = await supabase
      .from("verification_logs")
      .insert({
        pump_id: pumpId,
        admin_id: user.id,
        action: "rejected",
        notes: notes.trim() || null,
      });

    if (logError) throw logError;

    return pump;
  },

  async updatePump(
    pumpId: string,
    values: {
      name?: string;
      description?: string | null;
      address?: string;
      postal_code?: string | null;
      phone?: string | null;
      maps_url?: string | null;
      latitude?: number | null;
      longitude?: number | null;
      google_place_id?: string | null;
      map_provider?: string;
      company_id?: string;
      country_id?: string;
      state_id?: string;
      city_id?: string;
    },
  ) {
    const { data, error } = await supabase
      .from("pumps")
      .update({
        ...values,
        updated_at: new Date().toISOString(),
      })
      .eq("id", pumpId)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async setCoverPhoto(pumpId: string, photoId: string) {
    // Make sure the photo exists.
    const photo = await PhotosService.getPhotoById(photoId);

    if (!photo) {
      throw new Error("Photo not found.");
    }

    // Make sure the photo actually belongs to this pump.
    if (photo.pump_id !== pumpId) {
      throw new Error("Photo does not belong to this pump.");
    }

    // Remove the current cover from this pump.
    const { error: removeCoverError } = await supabase
      .from("photos")
      .update({
        is_cover: false,
      })
      .eq("pump_id", pumpId)
      .eq("is_cover", true);

    if (removeCoverError) {
      throw removeCoverError;
    }

    // Set the selected photo as the new cover.
    const { data: updatedPhoto, error: photoError } = await supabase
      .from("photos")
      .update({
        is_cover: true,
      })
      .eq("id", photoId)
      .select()
      .single();

    if (photoError) {
      throw photoError;
    }

    // Generate the public storage URL.
    const coverPhotoUrl = PhotosService.getPhotoUrl(photo.storage_path);

    // Store the cover URL on the pump itself.
    const { error: pumpError } = await supabase
      .from("pumps")
      .update({
        cover_photo_url: coverPhotoUrl,
        updated_at: new Date().toISOString(),
      })
      .eq("id", pumpId);

    if (pumpError) {
      throw pumpError;
    }

    return updatedPhoto;
  },

  async deletePumpPhoto(pumpId: string, photoId: string) {
    // Make sure the photo exists.
    const photo = await PhotosService.getPhotoById(photoId);

    if (!photo) {
      throw new Error("Photo not found.");
    }

    // Make sure the photo belongs to the pump we're editing.
    if (photo.pump_id !== pumpId) {
      throw new Error("Photo does not belong to this pump.");
    }

    // If deleting the current cover, remove the cover URL
    // from the pump first.
    if (photo.is_cover) {
      const { error: pumpError } = await supabase
        .from("pumps")
        .update({
          cover_photo_url: null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", pumpId);

      if (pumpError) {
        throw pumpError;
      }
    }

    // Delete the actual image from Supabase Storage.
    await PhotosService.deleteFile(photo.storage_path);

    // Delete the photo metadata row.
    await PhotosService.deletePhoto(photoId);

    return true;
  },
  async updateUserRole(userId: string, role: "user" | "admin" | "super_admin") {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) throw authError;

    if (!user) {
      throw new Error("You must be logged in.");
    }

    if (user.id === userId) {
      throw new Error("You cannot change your own role.");
    }

    const { data, error } = await supabase
      .from("users")
      .update({
        role,
      })
      .eq("id", userId)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  async updateUserVerification(userId: string, isVerified: boolean) {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) throw authError;

    if (!user) {
      throw new Error("You must be logged in.");
    }

    const { data, error } = await supabase
      .from("users")
      .update({
        is_verified: isVerified,
      })
      .eq("id", userId)
      .select()
      .single();

    if (error) throw error;

    return data;
  },
};
