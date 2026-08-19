import { useQuery } from "@tanstack/react-query";

import {
  CitiesService,
  CompanyService,
  FuelTypeService,
  PhotosService,
  PumpAmenityService,
  PumpFuelService,
  PumpService,
  ServiceService,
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

      const [company, city, pumpFuels, pumpServices, photos] =
        await Promise.all([
          pump.company_id
            ? CompanyService.getById(pump.company_id)
            : Promise.resolve(null),

          pump.city_id
            ? CitiesService.getCityById(pump.city_id)
            : Promise.resolve(null),

          PumpFuelService.getPumpFuels(pump.id),

          PumpAmenityService.getPumpAmenities(pump.id),

          PhotosService.getPumpPhotos(pump.id),
        ]);

      const fuels = await Promise.all(
        pumpFuels.map(async (pumpFuel) => {
          const fuel = await FuelTypeService.getFuelTypeById(
            pumpFuel.fuel_type_id,
          );

          if (!fuel) return null;

          return {
            id: fuel.id,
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
            name: service.name,
            slug: service.slug,
            icon: service.icon ?? undefined,
          };
        }),
      );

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

        photos,
      };
    },

    enabled: Boolean(id),
  });
}
