import { useQuery } from "@tanstack/react-query";

import {
  CitiesService,
  CompanyAvailableFuelService,
  CompanyService,
  FuelTypeService,
  PhotosService,
  PumpAmenityService,
  PumpFuelService,
  PumpService,
  ServiceService,
  UsersService,
  ReportsService,
} from "@/services";

import { adminKeys } from "./query-keys";

export function useAdminPumpDetails(id: string) {
  return useQuery({
    queryKey: adminKeys.pump(id),

    queryFn: async () => {
      const pump = await PumpService.getById(id);

      if (!pump) {
        throw new Error("Pump not found");
      }

      const [
        company,
        city,
        pumpFuels,
        pumpServices,
        photos,
        companyAvailableFuels,
      ] = await Promise.all([
        pump.company_id
          ? CompanyService.getById(pump.company_id)
          : Promise.resolve(null),

        pump.city_id
          ? CitiesService.getCityById(pump.city_id)
          : Promise.resolve(null),

        PumpFuelService.getPumpFuels(pump.id),

        PumpAmenityService.getPumpAmenities(pump.id),

        PhotosService.getPumpPhotos(pump.id),

        pump.company_id
          ? CompanyAvailableFuelService.getCompanyAvailableFuels(
              pump.company_id,
            )
          : Promise.resolve([]),
      ]);

      const fuels = await Promise.all(
        pumpFuels.map(async (pumpFuel) => {
          const fuel = await FuelTypeService.getFuelTypeById(
            pumpFuel.fuel_type_id,
          );

          if (!fuel) return null;

          return {
            id: fuel.id,
            pumpFuelId: pumpFuel.id,
            name: fuel.name,
            slug: fuel.slug,
            badgeColor: fuel.badge_color ?? undefined,
          };
        }),
      );

      const services = await Promise.all(
        pumpServices.map(async (pumpService) => {
          const service = await ServiceService.getServiceById(
            pumpService.service_id,
          );

          if (!service) return null;

          return {
            id: service.id,
            pumpServiceId: pumpService.id,
            name: service.name,
            slug: service.slug,
            icon: service.icon ?? undefined,
          };
        }),
      );

      const availableFuels = companyAvailableFuels.map((companyFuel) => ({
        id: companyFuel.fuel_type.id,
        name: companyFuel.fuel_type.name,
        slug: companyFuel.fuel_type.slug,
        badgeColor: companyFuel.fuel_type.badge_color ?? undefined,
      }));

      return {
        pump,

        company: company
          ? {
              id: company.id,
              name: company.name,
              logoUrl: company.logo_url ?? undefined,
            }
          : null,

        city: city
          ? {
              id: city.id,
              name: city.name,
            }
          : null,

        fuels: fuels.filter(
          (fuel): fuel is NonNullable<typeof fuel> => fuel !== null,
        ),

        services: services.filter(
          (service): service is NonNullable<typeof service> => service !== null,
        ),

        availableFuels,

        photos,

        isVerified: pump.status === "verified",
      };
    },

    enabled: Boolean(id),
  });
}

/* =====================================================
   ADMIN USERS
===================================================== */

export function useAdminUsers() {
  return useQuery({
    queryKey: adminKeys.usersList(),

    queryFn: () => UsersService.getUsers(),
  });
}

export function useAdminUser(id: string) {
  return useQuery({
    queryKey: adminKeys.user(id),

    queryFn: () => UsersService.getUserById(id),

    enabled: Boolean(id),
  });
}

/* =====================================================
   ADMIN REPORTS
===================================================== */

export function useAdminReports() {
  return useQuery({
    queryKey: adminKeys.reportsList(),

    queryFn: () => ReportsService.getAdminReports(),
  });
}

export function useAdminReport(id: string) {
  return useQuery({
    queryKey: adminKeys.report(id),

    queryFn: () => ReportsService.getAdminReportById(id),

    enabled: Boolean(id),
  });
}
