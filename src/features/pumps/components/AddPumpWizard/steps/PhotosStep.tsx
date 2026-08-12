"use client";

import { X, Upload, Image as ImageIcon } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";

import type { AddPumpFormValues } from "../validation";

const MAX_PHOTOS = 10;

// ==================================================
// IMAGE OPTIMIZATION - CAN BE ADJUSTED LATER
// ==================================================

const MAX_IMAGE_SIZE = 1600;
const IMAGE_QUALITY = 0.8;

// ==================================================

async function compressImage(file: File): Promise<File> {
  // Don't process non-image files
  if (!file.type.startsWith("image/")) {
    return file;
  }

  try {
    const image = await createImageBitmap(file);

    let width = image.width;
    let height = image.height;

    // Resize only if the image is larger than our maximum dimension
    if (width > MAX_IMAGE_SIZE || height > MAX_IMAGE_SIZE) {
      if (width > height) {
        width = MAX_IMAGE_SIZE;
        height = Math.round((image.height / image.width) * MAX_IMAGE_SIZE);
      } else {
        height = MAX_IMAGE_SIZE;
        width = Math.round((image.width / image.height) * MAX_IMAGE_SIZE);
      }
    }

    const canvas = document.createElement("canvas");

    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    if (!context) {
      image.close();
      return file;
    }

    context.drawImage(image, 0, 0, width, height);

    image.close();

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", IMAGE_QUALITY);
    });

    if (!blob) {
      return file;
    }

    // If compression somehow makes the file bigger,
    // keep the original instead.
    if (blob.size >= file.size) {
      return file;
    }

    const originalName = file.name.replace(/\.[^/.]+$/, "");

    return new File([blob], `${originalName}.webp`, {
      type: "image/webp",
      lastModified: Date.now(),
    });
  } catch (error) {
    console.warn("Image compression failed, using original file:", error);

    return file;
  }
}

export function PhotosStep() {
  const form = useFormContext<AddPumpFormValues>();

  const photos = useWatch({
    control: form.control,
    name: "photos",
  });

  async function handleFiles(files: FileList | null) {
    console.log("🔥 NEW PHOTO HANDLER RUNNING");
    if (!files) return;

    const newFiles = Array.from(files);

    const uniqueFiles = newFiles.filter(
      (file) =>
        !photos.some(
          (photo) =>
            photo.file.name === file.name &&
            photo.file.size === file.size &&
            photo.file.lastModified === file.lastModified,
        ),
    );

    // Respect MAX_PHOTOS before doing compression work
    const availableSlots = MAX_PHOTOS - photos.length;

    const filesToProcess = uniqueFiles.slice(0, availableSlots);

    if (!filesToProcess.length) return;

    // ==================================================
    // DEBUG CHECK - DELETE LATER
    // ==================================================

    console.log("📸 Original files:");

    filesToProcess.forEach((file) => {
      console.log(file.name, `${(file.size / 1024 / 1024).toFixed(2)} MB`);
    });

    // ==================================================

    const compressedFiles = await Promise.all(
      filesToProcess.map((file) => compressImage(file)),
    );

    // ==================================================
    // DEBUG CHECK - DELETE LATER
    // ==================================================

    console.log("📦 Compressed files:");

    compressedFiles.forEach((file) => {
      console.log(file.name, `${(file.size / 1024 / 1024).toFixed(2)} MB`);
    });

    // ==================================================

    const newPhotos = compressedFiles.map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
    }));

    const updated = [...photos, ...newPhotos].slice(0, MAX_PHOTOS);

    console.log("🔥 COMPRESSED PHOTOS READY:", compressedFiles);

    form.setValue("photos", updated, {
      shouldDirty: true,
      shouldValidate: true,
    });
  }

  function removePhoto(id: string) {
    const photo = photos.find((p) => p.id === id);

    if (photo) {
      URL.revokeObjectURL(photo.preview);
    }

    form.setValue(
      "photos",
      photos.filter((p) => p.id !== id),
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-xl font-semibold">Upload Photos</h2>

        <p className="text-sm text-muted-foreground">
          Add clear photos of the fuel station. You can upload up to{" "}
          {MAX_PHOTOS} images.
        </p>
      </div>

      <label
        htmlFor="photo-upload"
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed p-10 transition-colors hover:border-primary hover:bg-primary/5"
      >
        <Upload className="mb-4 h-10 w-10 text-muted-foreground" />

        <h3 className="font-medium">Upload Photos</h3>

        <p className="mt-2 text-center text-sm text-muted-foreground">
          Click anywhere in this area to select images
        </p>

        <p className="mt-1 text-xs text-muted-foreground">
          PNG, JPG, WEBP • Up to {MAX_PHOTOS} photos
        </p>

        <input
          id="photo-upload"
          hidden
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => {
            void handleFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>

      {!photos.length ? (
        <div className="rounded-lg border border-dashed p-10 text-center">
          <ImageIcon className="mx-auto mb-3 h-10 w-10 text-muted-foreground" />

          <h3 className="font-medium">No photos selected</h3>

          <p className="mt-2 text-sm text-muted-foreground">
            Upload a few photos so users can recognize the station.
          </p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <h3 className="font-medium">
              Selected Photos ({photos.length}/{MAX_PHOTOS})
            </h3>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="group relative aspect-square overflow-hidden rounded-xl border"
              >
                <img
                  src={photo.preview}
                  alt={photo.file.name}
                  className="h-full w-full object-cover"
                />

                <button
                  type="button"
                  onClick={() => removePhoto(photo.id)}
                  className="absolute right-2 top-2 rounded-full bg-background/90 p-1 opacity-0 transition group-hover:opacity-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
