import { useMutation, useQueryClient } from "@tanstack/react-query";

import { supabase } from "@/lib/supabase/browser";
import {
  CitiesService,
  PhotosService,
  PumpAmenityService,
  PumpFuelService,
  PumpService,
} from "@/services";

import type { AddPumpFormValues } from "../components/AddPumpWizard/validation";

import { pumpKeys } from "./query-keys";

// async function createPumpWithRelations(values: AddPumpFormValues) {
async function createPumpWithRelations({
  values,
  onUploadProgress,
  onStageChange,
}: {
  values: AddPumpFormValues;
  onUploadProgress?: (uploaded: number, total: number) => void;
  onStageChange?: (stage: "creating" | "uploading" | "finalizing") => void;
}) {
  console.log("🔥 MUTATION INPUT:", values);
  console.log("🔥 NAME:", values?.name);
  console.log("🔥 CITY:", values?.cityName);
  console.log("🔥 ADDRESS:", values?.address);

  onStageChange?.("creating");

  // ==================================================
  // DEBUG CHECK - DELETE THESE LOGS LATER
  // ==================================================
  const debugTime = (label: string) => {
    console.log(`[${new Date().toLocaleTimeString()}] ${label}`);
  };

  debugTime("🚀 SUBMIT START");
  // ==================================================

  // --------------------------------------------------
  // 1. Get authenticated user
  // --------------------------------------------------

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError) {
    throw authError;
  }

  if (!user) {
    throw new Error("You must be logged in to add a fuel station.");
  }

  // ==================================================
  // DEBUG CHECK
  // ==================================================
  debugTime("✅ AUTH COMPLETE");
  // ==================================================

  // --------------------------------------------------
  // 2. Find or create city
  // --------------------------------------------------

  const cityName = values.cityName.trim();

  const cities = await CitiesService.getCitiesByState(values.stateId);

  const existingCity = cities.find(
    (city) => city.name.trim().toLowerCase() === cityName.toLowerCase(),
  );

  let cityId: string;

  if (existingCity) {
    cityId = existingCity.id;
  } else {
    const newCity = await CitiesService.createCity({
      name: cityName,
      state_id: values.stateId,
      country_id: values.countryId,
      is_active: true,
    });

    cityId = newCity.id;
  }

  // ==================================================
  // DEBUG CHECK
  // ==================================================
  debugTime("✅ CITY COMPLETE");
  // ==================================================

  // --------------------------------------------------
  // 3. Create pump
  // --------------------------------------------------

  const pump = await PumpService.create({
    company_id: values.companyId,
    name: values.name.trim(),

    phone: values.phone?.trim() || null,
    maps_url: values.mapsUrl?.trim() || null,
    description: values.description?.trim() || null,

    country_id: values.countryId,
    state_id: values.stateId,
    city_id: cityId,

    address: values.address.trim(),
    postal_code: values.postalCode?.trim() || null,

    latitude: values.latitude ?? null,
    longitude: values.longitude ?? null,

    added_by: user.id,
  });

  // ==================================================
  // DEBUG CHECK
  // ==================================================
  debugTime("✅ PUMP COMPLETE");
  // ==================================================

  // --------------------------------------------------
  // 4. Add selected fuels in parallel
  // --------------------------------------------------

  // await Promise.all(
  //   values.fuelIds.map((fuelTypeId) =>
  //     PumpFuelService.addFuelToPump({
  //       pump_id: pump.id,
  //       fuel_type_id: fuelTypeId,
  //       created_by: user.id,
  //     }),
  //   ), delete
  // );

  await PumpFuelService.addFuelsToPump(
    values.fuelIds.map((fuelTypeId) => ({
      pump_id: pump.id,
      fuel_type_id: fuelTypeId,
      created_by: user.id,
    })),
  );

  // ==================================================
  // DEBUG CHECK
  // ==================================================
  debugTime("✅ FUELS COMPLETE");
  // ==================================================

  // --------------------------------------------------
  // 5. Add selected services in parallel
  // --------------------------------------------------

  // await Promise.all(
  //   values.serviceIds.map((serviceId) =>
  //     PumpAmenityService.addAmenityToPump({
  //       pump_id: pump.id,
  //       service_id: serviceId,
  //     }),
  //   ), delete
  // );

  await PumpAmenityService.addAmenitiesToPump(
    values.serviceIds.map((serviceId) => ({
      pump_id: pump.id,
      service_id: serviceId,
    })),
  );

  // ==================================================
  // DEBUG CHECK
  // ==================================================
  debugTime("✅ SERVICES COMPLETE");
  // ==================================================

  // --------------------------------------------------
  // 6. Prepare photo upload jobs
  // --------------------------------------------------

  const photoJobs = values.photos.map((photo, index) => {
    const photoId = crypto.randomUUID();

    const safeFileName = photo.file.name
      .replace(/[^a-zA-Z0-9._-]/g, "-")
      .toLowerCase();

    const storagePath = `pumps/${pump.id}/${photoId}-${safeFileName}`;

    return {
      file: photo.file,
      photoId,
      storagePath,
      isCover: index === 0,
    };
  });

  // ==================================================
  // DEBUG CHECK
  // ==================================================
  debugTime("✅ PHOTO PREP COMPLETE");
  console.log("📸 PHOTO COUNT:", photoJobs.length);
  // ==================================================

  // --------------------------------------------------
  // 7. Upload photos in parallel
  // --------------------------------------------------

  onStageChange?.("uploading");
  let uploadedCount = 0;

  await Promise.all(
    photoJobs.map((photo) =>
      PhotosService.uploadFile(photo.storagePath, photo.file, () => {
        uploadedCount += 1;

        onUploadProgress?.(uploadedCount, photoJobs.length);

        console.log(`📸 PHOTO UPLOAD: ${uploadedCount}/${photoJobs.length}`);
      }),
    ),
  );

  // ==================================================
  // DEBUG CHECK
  // ==================================================
  debugTime("✅ PHOTO UPLOADS COMPLETE");
  onStageChange?.("finalizing");
  // ==================================================

  // --------------------------------------------------
  // 8. Save photo metadata in parallel
  // --------------------------------------------------

  // await Promise.all(
  //   photoJobs.map((photo) =>
  //     PhotosService.createPhoto({
  //       pump_id: pump.id,
  //       storage_path: photo.storagePath,
  //       uploaded_by: user.id,
  //       approved: false,
  //       is_cover: photo.isCover,
  //     }), delete
  //   ),
  // );

  try {
    await PhotosService.createPhotos(
      photoJobs.map((photo) => ({
        pump_id: pump.id,
        storage_path: photo.storagePath,
        uploaded_by: user.id,
        approved: false,
        is_cover: photo.isCover,
      })),
    );
  } catch (metadataError) {
    // Clean up newly uploaded immutable Storage objects so they aren't orphaned.
    await Promise.allSettled(
      photoJobs.map((photo) => PhotosService.deleteFile(photo.storagePath)),
    );
    throw metadataError;
  }

  // ==================================================
  // DEBUG CHECK
  // ==================================================
  debugTime("✅ PHOTO METADATA COMPLETE");
  // ==================================================

  // --------------------------------------------------
  // 9. Set cover photo URL
  // --------------------------------------------------

  const firstPhoto = photoJobs[0];

  if (firstPhoto) {
    const coverPhotoUrl = PhotosService.getPhotoUrl(firstPhoto.storagePath);

    await PumpService.update(pump.id, {
      cover_photo_url: coverPhotoUrl,
    });
  }

  // ==================================================
  // DEBUG CHECK
  // ==================================================
  debugTime("✅ COVER UPDATE COMPLETE");
  debugTime("🏁 SUBMIT COMPLETE");
  // ==================================================

  // --------------------------------------------------
  // 10. Return created pump
  // --------------------------------------------------

  return pump;
}

export function useCreatePump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createPumpWithRelations,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: pumpKeys.all,
      });
    },
  });
}

export function useUpdatePump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      pump,
    }: {
      id: string;
      pump: Parameters<typeof PumpService.update>[1];
    }) => PumpService.update(id, pump),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: pumpKeys.all,
      });
    },
  });
}

export function useDeletePump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: PumpService.delete,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: pumpKeys.all,
      });
    },
  });
}
