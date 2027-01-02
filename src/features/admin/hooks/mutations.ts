import { useMutation, useQueryClient } from "@tanstack/react-query";

import {
  AdminService,
  PumpAmenityService,
  PumpFuelService,
  ReportsService,
} from "@/services";

import { adminKeys } from "./query-keys";
import { pumpKeys } from "@/features/pumps/hooks/query-keys";

export function useApprovePump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (pumpId: string) => AdminService.approvePump(pumpId),

    onSuccess: (_, pumpId) => {
      queryClient.invalidateQueries({
        queryKey: adminKeys.pump(pumpId),
      });

      queryClient.invalidateQueries({
        queryKey: adminKeys.verificationList(),
      });
    },
  });
}

export function useRejectPump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ pumpId, notes }: { pumpId: string; notes: string }) =>
      AdminService.rejectPump(pumpId, notes),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: adminKeys.pump(variables.pumpId),
      });

      queryClient.invalidateQueries({
        queryKey: adminKeys.verificationList(),
      });
    },
  });
}

export function useUpdateAdminPump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      pumpId,
      values,
    }: {
      pumpId: string;
      values: Parameters<typeof AdminService.updatePump>[1];
    }) => AdminService.updatePump(pumpId, values),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: adminKeys.pump(variables.pumpId),
      });

      queryClient.invalidateQueries({
        queryKey: adminKeys.verificationList(),
      });
    },
  });
}

export function useUpdateAdminPumpRelations() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      pumpId,
      fuelTypeIds,
      serviceIds,
      currentFuels,
      currentServices,
    }: {
      pumpId: string;

      /**
       * Fuel type IDs selected by the admin.
       */
      fuelTypeIds: string[];

      /**
       * Service IDs selected by the admin.
       */
      serviceIds: string[];

      /**
       * Current pump_fuels relationships.
       */
      currentFuels: {
        id: string;
        pumpFuelId: string;
      }[];

      /**
       * Current pump_services relationships.
       */
      currentServices: {
        id: string;
        pumpServiceId: string;
      }[];
    }) => {
      /*
       * =====================================================
       * FUELS
       * =====================================================
       */

      const currentFuelIds = new Set(currentFuels.map((fuel) => fuel.id));

      const selectedFuelIds = new Set(fuelTypeIds);

      /*
       * Fuels selected by admin but not currently
       * attached to this pump.
       */
      const fuelsToAdd = fuelTypeIds.filter(
        (fuelId) => !currentFuelIds.has(fuelId),
      );

      /*
       * Fuels currently attached but no longer selected.
       */
      const fuelsToRemove = currentFuels.filter(
        (fuel) => !selectedFuelIds.has(fuel.id),
      );

      /*
       * Add new fuels.
       */
      if (fuelsToAdd.length > 0) {
        await PumpFuelService.addFuelsToPump(
          fuelsToAdd.map((fuelTypeId) => ({
            pump_id: pumpId,
            fuel_type_id: fuelTypeId,
          })),
        );
      }

      /*
       * Remove deselected fuels.
       */
      if (fuelsToRemove.length > 0) {
        await Promise.all(
          fuelsToRemove.map((fuel) =>
            PumpFuelService.removeFuelFromPump(fuel.pumpFuelId),
          ),
        );
      }

      /*
       * =====================================================
       * SERVICES
       * =====================================================
       */

      const currentServiceIds = new Set(
        currentServices.map((service) => service.id),
      );

      const selectedServiceIds = new Set(serviceIds);

      /*
       * Services selected by admin but not currently
       * attached to this pump.
       */
      const servicesToAdd = serviceIds.filter(
        (serviceId) => !currentServiceIds.has(serviceId),
      );

      /*
       * Services currently attached but no longer selected.
       */
      const servicesToRemove = currentServices.filter(
        (service) => !selectedServiceIds.has(service.id),
      );

      /*
       * Add new services.
       */
      if (servicesToAdd.length > 0) {
        await PumpAmenityService.addAmenitiesToPump(
          servicesToAdd.map((serviceId) => ({
            pump_id: pumpId,
            service_id: serviceId,
          })),
        );
      }

      /*
       * Remove deselected services.
       */
      if (servicesToRemove.length > 0) {
        await Promise.all(
          servicesToRemove.map((service) =>
            PumpAmenityService.removeAmenityFromPump(service.pumpServiceId),
          ),
        );
      }

      return true;
    },

    onSuccess: (_, variables) => {
      /*
       * Refresh the complete pump details.
       *
       * This updates:
       * - pump details
       * - assigned fuels
       * - available company fuels
       * - assigned services
       * - photos
       */
      queryClient.invalidateQueries({
        queryKey: adminKeys.pump(variables.pumpId),
      });

      /*
       * Refresh the verification list as well.
       */
      queryClient.invalidateQueries({
        queryKey: adminKeys.verificationList(),
      });
    },
  });
}

/**
 * Set a photo as the pump's cover photo.
 */
export function useSetCoverPhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ pumpId, photoId }: { pumpId: string; photoId: string }) =>
      AdminService.setCoverPhoto(pumpId, photoId),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: adminKeys.pump(variables.pumpId),
      });
    },
  });
}

/**
 * Delete a photo from a pump.
 *
 * This removes:
 * - the photo metadata from `photos`
 * - the actual image from Supabase Storage
 *
 * If the deleted photo is the cover photo,
 * the pump's `cover_photo_url` is cleared.
 */
export function useDeletePumpPhoto() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ pumpId, photoId }: { pumpId: string; photoId: string }) =>
      AdminService.deletePumpPhoto(pumpId, photoId),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: adminKeys.pump(variables.pumpId),
      });
    },
  });
}

/* =====================================================
   ADMIN USERS
===================================================== */

/**
 * Change a user's role.
 *
 * Allowed roles:
 * - user
 * - admin
 * - super_admin
 */
export function useUpdateAdminUserRole() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      role,
    }: {
      userId: string;
      role: "user" | "admin" | "super_admin";
    }) => AdminService.updateUserRole(userId, role),

    onSuccess: (_, variables) => {
      /*
       * Refresh the individual user.
       */
      queryClient.invalidateQueries({
        queryKey: adminKeys.user(variables.userId),
      });

      /*
       * Refresh the users list.
       */
      queryClient.invalidateQueries({
        queryKey: adminKeys.usersList(),
      });
    },
  });
}

/**
 * Verify or unverify a user.
 */
export function useUpdateAdminUserVerification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      isVerified,
    }: {
      userId: string;
      isVerified: boolean;
    }) => AdminService.updateUserVerification(userId, isVerified),

    onSuccess: (_, variables) => {
      /*
       * Refresh the individual user.
       */
      queryClient.invalidateQueries({
        queryKey: adminKeys.user(variables.userId),
      });

      /*
       * Refresh the users list.
       */
      queryClient.invalidateQueries({
        queryKey: adminKeys.usersList(),
      });
    },
  });
}
/* =====================================================
   ADMIN REPORTS
===================================================== */

/**
 * Resolve a report.
 */
export function useResolveReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      reportId,
      adminId,
    }: {
      reportId: string;
      adminId: string;
    }) =>
      ReportsService.updateReport(reportId, {
        status: "resolved",
        resolved_by: adminId,
        resolved_at: new Date().toISOString(),
      }),

    onSuccess: (_, variables) => {
      /*
       * Refresh individual report.
       */
      queryClient.invalidateQueries({
        queryKey: adminKeys.report(variables.reportId),
      });

      /*
       * Refresh reports list.
       */
      queryClient.invalidateQueries({
        queryKey: adminKeys.reportsList(),
      });
    },
  });
}

/**
 * Dismiss a report.
 */
export function useDismissReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      reportId,
      adminId,
    }: {
      reportId: string;
      adminId: string;
    }) =>
      ReportsService.updateReport(reportId, {
        status: "dismissed",
        resolved_by: adminId,
        resolved_at: new Date().toISOString(),
      }),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: adminKeys.report(variables.reportId),
      });

      queryClient.invalidateQueries({
        queryKey: adminKeys.reportsList(),
      });
    },
  });
}

/**
 * Permanently delete a pump (verified, pending, or rejected).
 */
export function useDeletePump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (pumpId: string) => AdminService.deletePump(pumpId),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: adminKeys.all,
      });

      queryClient.invalidateQueries({
        queryKey: pumpKeys.all,
      });
    },
  });
}

/**
 * Soft-delete a verified pump (removed immediately, permanently deleted after 14 days).
 */
export function useRequestPumpDeletion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ pumpId, reason }: { pumpId: string; reason: string }) =>
      AdminService.requestPumpDeletion(pumpId, reason),

    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: adminKeys.pump(variables.pumpId),
      });
      queryClient.invalidateQueries({
        queryKey: adminKeys.all,
      });
      queryClient.invalidateQueries({
        queryKey: pumpKeys.all,
      });
    },
  });
}

/**
 * Restore a soft-deleted verified pump before permanent cleanup.
 */
export function useRestoreDeletedPump() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (pumpId: string) => AdminService.restoreDeletedPump(pumpId),

    onSuccess: (_, pumpId) => {
      queryClient.invalidateQueries({
        queryKey: adminKeys.pump(pumpId),
      });
      queryClient.invalidateQueries({
        queryKey: adminKeys.all,
      });
      queryClient.invalidateQueries({
        queryKey: pumpKeys.all,
      });
    },
  });
}
