"use client";

import { useMemo } from "react";
import { Check, Loader2, Star, Trash2 } from "lucide-react";

import { useDeletePumpPhoto, useSetCoverPhoto } from "@/features/admin/hooks";

import { PhotosService } from "@/services/photos";

import type { Database } from "@/lib/supabase/database";

type Photo = Database["public"]["Tables"]["photos"]["Row"];

interface AdminPumpPhotoManagerProps {
  pumpId: string;
  photos: Photo[];
}

export function AdminPumpPhotoManager({
  pumpId,
  photos,
}: AdminPumpPhotoManagerProps) {
  const setCoverPhoto = useSetCoverPhoto();
  const deletePumpPhoto = useDeletePumpPhoto();

  const sortedPhotos = useMemo(() => {
    return [...photos].sort((a, b) => {
      if (a.is_cover && !b.is_cover) return -1;
      if (!a.is_cover && b.is_cover) return 1;

      return (
        new Date(b.created_at ?? 0).getTime() -
        new Date(a.created_at ?? 0).getTime()
      );
    });
  }, [photos]);

  function handleSetCover(photoId: string) {
    setCoverPhoto.mutate(
      {
        pumpId,
        photoId,
      },
      {
        onError: (error) => {
          console.error("SET COVER PHOTO ERROR:", error);
        },
      },
    );
  }

  function handleDelete(photo: Photo) {
    const confirmed = window.confirm(
      photo.is_cover
        ? "This photo is the current cover photo. Delete it anyway?"
        : "Are you sure you want to delete this photo?",
    );

    if (!confirmed) return;

    deletePumpPhoto.mutate(
      {
        pumpId,
        photoId: photo.id,
      },
      {
        onError: (error) => {
          console.error("DELETE PHOTO ERROR:", error);
        },
      },
    );
  }

  const mutationError =
    setCoverPhoto.error?.message ?? deletePumpPhoto.error?.message ?? null;

  if (photos.length === 0) {
    return (
      <section className="rounded-xl border p-5">
        <h2 className="font-semibold">Photo management</h2>

        <p className="mt-2 text-sm text-muted-foreground">
          No photos have been submitted for this station.
        </p>
      </section>
    );
  }

  return (
    <section className="rounded-xl border p-5">
      <div className="mb-5">
        <h2 className="font-semibold">Photo management</h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Review submitted photos, choose the station cover photo, or remove
          incorrect photos.
        </p>
      </div>

      {mutationError && (
        <div className="mb-5 rounded-lg border border-destructive/30 bg-destructive/10 p-4">
          <p className="text-sm font-medium text-destructive">
            Photo action failed
          </p>

          <p className="mt-1 break-words text-sm text-destructive/90">
            {mutationError}
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {sortedPhotos.map((photo) => {
          const photoUrl = PhotosService.getPhotoUrl(photo.storage_path);

          const isSettingCover =
            setCoverPhoto.isPending &&
            setCoverPhoto.variables?.photoId === photo.id;

          const isDeleting =
            deletePumpPhoto.isPending &&
            deletePumpPhoto.variables?.photoId === photo.id;

          const isBusy = isSettingCover || isDeleting;

          return (
            <div key={photo.id} className="overflow-hidden rounded-xl border">
              <div className="relative aspect-video bg-muted">
                <img
                  src={photoUrl}
                  alt={photo.caption || "Fuel station submitted photo"}
                  className="h-full w-full object-cover"
                />

                {photo.is_cover && (
                  <div className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium">
                    <Star className="h-3.5 w-3.5 fill-current" />
                    Cover photo
                  </div>
                )}
              </div>

              <div className="space-y-3 p-3">
                {photo.caption && (
                  <p className="text-sm text-muted-foreground">
                    {photo.caption}
                  </p>
                )}

                <div className="flex gap-2">
                  {!photo.is_cover ? (
                    <button
                      type="button"
                      onClick={() => handleSetCover(photo.id)}
                      disabled={isBusy}
                      className="inline-flex flex-1 items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isSettingCover ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Star className="h-4 w-4" />
                      )}

                      {isSettingCover ? "Setting..." : "Set cover"}
                    </button>
                  ) : (
                    <div className="inline-flex flex-1 items-center justify-center gap-2 rounded-md bg-muted px-3 py-2 text-sm font-medium">
                      <Check className="h-4 w-4" />
                      Current cover
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => handleDelete(photo)}
                    disabled={isBusy}
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-destructive px-3 py-2 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label="Delete photo"
                  >
                    {isDeleting ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
