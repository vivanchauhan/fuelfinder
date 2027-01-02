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
      .is("deletion_requested_at", null)
      .select()
      .maybeSingle();

    if (pumpError) throw pumpError;
    if (!pump) {
      throw new Error(
        "Station not found, already deleted, or scheduled for deletion (use Restore Pump).",
      );
    }

    const { error: logError } = await supabase
      .from("verification_logs")
      .insert({
        pump_id: pumpId,
        admin_id: user.id,
        action: "approved",
        notes: null,
      });

    if (logError) throw logError;

    // Notify submitter that their station was approved
    if (pump.added_by) {
      await supabase.from("notifications").insert({
        user_id: pump.added_by,
        title: "Station approved!",
        body: `Your submission "${pump.name}" is now verified and live on FuelFinder.`,
        is_read: false,
      });
    }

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
      .is("deletion_requested_at", null)
      .select()
      .maybeSingle();

    if (pumpError) throw pumpError;
    if (!pump) {
      throw new Error(
        "Station not found, already deleted, or scheduled for deletion.",
      );
    }

    const { error: logError } = await supabase
      .from("verification_logs")
      .insert({
        pump_id: pumpId,
        admin_id: user.id,
        action: "rejected",
        notes: notes.trim() || null,
      });

    if (logError) throw logError;

    // Notify submitter with rejection reason and edit deadline
    if (pump.added_by) {
      const reason = notes.trim();
      const body = reason
        ? `Your submission "${pump.name}" was rejected: ${reason}. Please edit and resubmit within 14 days or it will be automatically deleted.`
        : `Your submission "${pump.name}" was rejected. Please review, edit, and resubmit within 14 days or it will be automatically deleted.`;

      await supabase.from("notifications").insert({
        user_id: pump.added_by,
        title: "Station rejected — action needed",
        body,
        is_read: false,
      });
    }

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

  async deletePump(pumpId: string) {
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError) throw authError;

    if (!user) {
      throw new Error("You must be logged in.");
    }

    // Grab basic info before deletion so we can notify the submitter.
    const { data: pump } = await supabase
      .from("pumps")
      .select("id, name, added_by")
      .eq("id", pumpId)
      .maybeSingle();

    // Remove associated storage files first so nothing is orphaned.
    const photos = await PhotosService.getPumpPhotos(pumpId);
    for (const photo of photos) {
      try {
        await PhotosService.deleteFile(photo.storage_path);
      } catch (storageError) {
        console.warn("Failed to remove photo file:", storageError);
      }
    }

    // Delete dependent rows before deleting the pump (safe even without CASCADE).
    await Promise.all([
      supabase.from("photos").delete().eq("pump_id", pumpId),
      supabase.from("pump_fuels").delete().eq("pump_id", pumpId),
      supabase.from("pump_services").delete().eq("pump_id", pumpId),
      supabase.from("fuel_availability_votes").delete().eq("pump_id", pumpId),
      supabase.from("saved_pumps").delete().eq("pump_id", pumpId),
      supabase.from("reports").delete().eq("pump_id", pumpId),
      supabase.from("edits").delete().eq("pump_id", pumpId),
      supabase.from("verification_logs").delete().eq("pump_id", pumpId),
    ]);

    const { error: deleteError } = await supabase
      .from("pumps")
      .delete()
      .eq("id", pumpId);

    if (deleteError) throw deleteError;

    if (pump?.added_by) {
      await supabase.from("notifications").insert({
        user_id: pump.added_by,
        title: "Station removed",
        body: `The station "${pump.name}" has been deleted by an administrator.`,
        is_read: false,
      });
    }

    return true;
  },

  async requestPumpDeletion(pumpId: string, reason: string) {
    const trimmedReason = reason.trim();
    if (!trimmedReason) {
      throw new Error("Deletion reason is required.");
    }

    const { data, error } = await supabase.rpc("request_pump_deletion", {
      p_pump_id: pumpId,
      p_reason: trimmedReason,
    });

    if (error) throw error;
    return data;
  },

  async restoreDeletedPump(pumpId: string) {
    const { data, error } = await supabase.rpc("restore_deleted_pump", {
      p_pump_id: pumpId,
    });

    if (error) throw error;
    return data;
  },
};
