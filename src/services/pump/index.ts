import { supabase } from "@/lib/supabase/browser";
import type { Database } from "@/lib/supabase/database";
import type { PumpDiscoveryData } from "@/types/pump-discovery";
import type {
  PumpDetailsData,
  PumpDetailsFuel,
  PumpDetailsService,
  PumpDetailsAvailableFuel,
} from "@/types/pump-details";

type Pump = Database["public"]["Tables"]["pumps"]["Row"];

export const PumpService = {
  /**
   * Used on the Explore page
   */
  async getExplorePumps(): Promise<Pump[]> {
    const { data, error } = await supabase
      .from("pumps")
      .select("*")
      .eq("is_active", true)
      .eq("status", "verified")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Used by Super Admin
   */
  async getAllForAdmin(): Promise<Pump[]> {
    const { data, error } = await supabase
      .from("pumps")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Used by Super Admin verification panel
   */
  async getByStatus(
    status: Database["public"]["Tables"]["pumps"]["Row"]["status"],
  ): Promise<Pump[]> {
    const { data, error } = await supabase
      .from("pumps")
      .select("*")
      .eq("status", status)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Used on the Explore page.
   * Returns all data required by PumpCard in batched queries.
   */
  async getExplorePumpCards(): Promise<PumpDiscoveryData[]> {
    const { data: pumps, error: pumpsError } = await supabase
      .from("pumps")
      .select("*")
      .eq("is_active", true)
      .eq("status", "verified")
      .order("created_at", { ascending: false });

    if (pumpsError) throw pumpsError;

    if (!pumps.length) {
      return [];
    }

    const pumpIds = pumps.map((pump) => pump.id);

    const companyIds = [
      ...new Set(
        pumps
          .map((pump) => pump.company_id)
          .filter((id): id is string => Boolean(id)),
      ),
    ];

    const cityIds = [
      ...new Set(
        pumps
          .map((pump) => pump.city_id)
          .filter((id): id is string => Boolean(id)),
      ),
    ];

    const [
      { data: companies, error: companiesError },
      { data: cities, error: citiesError },
      { data: pumpFuels, error: pumpFuelsError },
      { data: pumpServices, error: pumpServicesError },
    ] = await Promise.all([
      supabase
        .from("companies")
        .select("id, name, logo_url")
        .in("id", companyIds),

      supabase.from("cities").select("id, name").in("id", cityIds),

      supabase
        .from("pump_fuels")
        .select("pump_id, fuel_type_id")
        .in("pump_id", pumpIds),

      supabase
        .from("pump_services")
        .select("pump_id, service_id")
        .in("pump_id", pumpIds),
    ]);

    if (companiesError) throw companiesError;
    if (citiesError) throw citiesError;
    if (pumpFuelsError) throw pumpFuelsError;
    if (pumpServicesError) throw pumpServicesError;

    const fuelTypeIds = [
      ...new Set(pumpFuels.map((pumpFuel) => pumpFuel.fuel_type_id)),
    ];

    const serviceIds = [
      ...new Set(pumpServices.map((pumpService) => pumpService.service_id)),
    ];

    const [
      { data: fuelTypes, error: fuelTypesError },
      { data: services, error: servicesError },
    ] = await Promise.all([
      fuelTypeIds.length > 0
        ? supabase
            .from("fuel_types")
            .select(
              "id, name, slug, badge_color, fuel_code, ethanol_percentage, octane_rating",
            )
            .in("id", fuelTypeIds)
        : Promise.resolve({ data: [], error: null }),

      serviceIds.length > 0
        ? supabase
            .from("services")
            .select("id, name, slug, icon")
            .in("id", serviceIds)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (fuelTypesError) throw fuelTypesError;
    if (servicesError) throw servicesError;

    const companiesById = new Map(
      companies.map((company) => [company.id, company]),
    );

    const citiesById = new Map(cities.map((city) => [city.id, city]));

    const fuelTypesById = new Map(
      fuelTypes.map((fuelType) => [fuelType.id, fuelType]),
    );

    const servicesById = new Map(
      services.map((service) => [service.id, service]),
    );

    const fuelsByPumpId = new Map<string, PumpDiscoveryData["fuels"]>();

    for (const pumpFuel of pumpFuels) {
      const fuel = fuelTypesById.get(pumpFuel.fuel_type_id);

      if (!fuel) continue;

      const existing = fuelsByPumpId.get(pumpFuel.pump_id) ?? [];

      existing.push({
        id: fuel.id,
        name: fuel.name,
        slug: fuel.slug,
        badgeColor: fuel.badge_color ?? undefined,
        fuelCode: fuel.fuel_code,
        ethanolPercentage: fuel.ethanol_percentage,
        octaneRating: fuel.octane_rating,
      });

      fuelsByPumpId.set(pumpFuel.pump_id, existing);
    }

    const servicesByPumpId = new Map<string, PumpDiscoveryData["services"]>();

    for (const pumpService of pumpServices) {
      const service = servicesById.get(pumpService.service_id);

      if (!service) continue;

      const existing = servicesByPumpId.get(pumpService.pump_id) ?? [];

      existing.push({
        id: service.id,
        name: service.name,
        slug: service.slug,
        icon: service.icon ?? undefined,
      });

      servicesByPumpId.set(pumpService.pump_id, existing);
    }

    return pumps.flatMap((pump) => {
      if (!pump.company_id || !pump.city_id) {
        return [];
      }

      const company = companiesById.get(pump.company_id);
      const city = citiesById.get(pump.city_id);

      if (!company || !city) {
        return [];
      }

      return [
        {
          id: pump.id,
          name: pump.name,
          address: pump.address,
          coverPhoto: pump.cover_photo_url ?? undefined,
          latitude: pump.latitude,
          longitude: pump.longitude,
          mapsUrl: pump.maps_url,

          company: {
            id: company.id,
            name: company.name,
            logoUrl: company.logo_url ?? undefined,
          },

          city: {
            id: city.id,
            name: city.name,
          },

          fuels: fuelsByPumpId.get(pump.id) ?? [],
          services: servicesByPumpId.get(pump.id) ?? [],

          isVerified: pump.status === "verified",
        },
      ];
    });
  },

  /**
   * Used on /pumps/[slug]
   */
  async getBySlug(slug: string): Promise<Pump | null> {
    const { data, error } = await supabase
      .from("pumps")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  /**
   * Used inside Dashboard
   */
  async getMyPumps(userId: string): Promise<Pump[]> {
    const { data, error } = await supabase
      .from("pumps")
      .select("*")
      .eq("added_by", userId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return data;
  },

  /**
   * Add Pump Wizard
   */
  async create(
    pump: Database["public"]["Tables"]["pumps"]["Insert"],
  ): Promise<Pump> {
    const { data, error } = await supabase
      .from("pumps")
      .insert(pump)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Edit Pump
   */
  async update(
    id: string,
    pump: Database["public"]["Tables"]["pumps"]["Update"],
  ): Promise<Pump> {
    const { data, error } = await supabase
      .from("pumps")
      .update(pump)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;

    return data;
  },

  /**
   * Dashboard delete
   */
  async delete(id: string): Promise<void> {
    const { error } = await supabase.from("pumps").delete().eq("id", id);

    if (error) throw error;
  },

  /**
   * Get single pump by ID
   */
  async getById(id: string): Promise<Pump | null> {
    const { data, error } = await supabase
      .from("pumps")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) throw error;

    return data;
  },

  /**
   * Used on /pumps/[id]
   *
   * Returns the pump together with all related information
   * required by the public details page and admin panel.
   */
  async getDetails(id: string): Promise<PumpDetailsData | null> {
    const { data: pump, error: pumpError } = await supabase
      .from("pumps")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (pumpError) throw pumpError;

    if (!pump) {
      return null;
    }

    /*
     * Fetch direct pump relations.
     */
    const [
      { data: company, error: companyError },
      { data: city, error: cityError },
      { data: pumpFuels, error: pumpFuelsError },
      { data: pumpServices, error: pumpServicesError },
      { data: photos, error: photosError },
    ] = await Promise.all([
      pump.company_id
        ? supabase
            .from("companies")
            .select("id, name, logo_url")
            .eq("id", pump.company_id)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),

      pump.city_id
        ? supabase
            .from("cities")
            .select("id, name")
            .eq("id", pump.city_id)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),

      supabase
        .from("pump_fuels")
        .select("id, pump_id, fuel_type_id")
        .eq("pump_id", pump.id),

      supabase
        .from("pump_services")
        .select("id, pump_id, service_id")
        .eq("pump_id", pump.id),

      supabase
        .from("photos")
        .select("*")
        .eq("pump_id", pump.id)
        .order("created_at", { ascending: false }),
    ]);

    if (companyError) throw companyError;
    if (cityError) throw cityError;
    if (pumpFuelsError) throw pumpFuelsError;
    if (pumpServicesError) throw pumpServicesError;
    if (photosError) throw photosError;

    /*
     * Get all fuel and service IDs attached to the pump.
     */
    const fuelTypeIds = [
      ...new Set(pumpFuels.map((item) => item.fuel_type_id)),
    ];

    const serviceIds = [
      ...new Set(pumpServices.map((item) => item.service_id)),
    ];

    /*
     * Fetch related fuel types, services,
     * and fuels available for the company.
     */
    const [
      { data: fuelTypes, error: fuelTypesError },
      { data: services, error: servicesError },
      { data: companyAvailableFuels, error: companyAvailableFuelsError },
    ] = await Promise.all([
      fuelTypeIds.length > 0
        ? supabase
            .from("fuel_types")
            .select(
              "id, name, slug, badge_color, fuel_code, ethanol_percentage, octane_rating",
            )
            .in("id", fuelTypeIds)
        : Promise.resolve({ data: [], error: null }),

      serviceIds.length > 0
        ? supabase
            .from("services")
            .select("id, name, slug, icon")
            .in("id", serviceIds)
        : Promise.resolve({ data: [], error: null }),

      pump.company_id
        ? supabase
            .from("company_available_fuels")
            .select("fuel_type_id")
            .eq("company_id", pump.company_id)
        : Promise.resolve({ data: [], error: null }),
    ]);

    if (fuelTypesError) throw fuelTypesError;
    if (servicesError) throw servicesError;
    if (companyAvailableFuelsError) {
      throw companyAvailableFuelsError;
    }

    /*
     * Fetch the actual fuel details allowed by the company.
     */
    const availableFuelTypeIds = [
      ...new Set(companyAvailableFuels.map((item) => item.fuel_type_id)),
    ];

    const { data: availableFuelTypes, error: availableFuelTypesError } =
      availableFuelTypeIds.length > 0
        ? await supabase
            .from("fuel_types")
            .select("id, name, slug, badge_color")
            .in("id", availableFuelTypeIds)
        : { data: [], error: null };

    if (availableFuelTypesError) {
      throw availableFuelTypesError;
    }

    /*
     * Create lookup maps.
     */
    const fuelTypesById = new Map(fuelTypes.map((fuel) => [fuel.id, fuel]));

    const servicesById = new Map(
      services.map((service) => [service.id, service]),
    );

    /*
     * Fuels currently assigned to the pump.
     */
    const fuels: PumpDetailsFuel[] = [];

    for (const pumpFuel of pumpFuels) {
      const fuel = fuelTypesById.get(pumpFuel.fuel_type_id);

      if (!fuel) continue;

      fuels.push({
        id: fuel.id,
        pumpFuelId: pumpFuel.id,
        name: fuel.name,
        slug: fuel.slug,
        badgeColor: fuel.badge_color ?? undefined,
        fuelCode: fuel.fuel_code,
        ethanolPercentage: fuel.ethanol_percentage,
        octaneRating: fuel.octane_rating,
      });
    }

    /*
     * Services currently assigned to the pump.
     */
    const pumpServicesList: PumpDetailsService[] = [];

    for (const pumpService of pumpServices) {
      const service = servicesById.get(pumpService.service_id);

      if (!service) continue;

      pumpServicesList.push({
        id: service.id,
        pumpServiceId: pumpService.id,
        name: service.name,
        slug: service.slug,
        icon: service.icon ?? undefined,
      });
    }

    /*
     * Fuels allowed for this pump's company.
     */
    const availableFuels: PumpDetailsAvailableFuel[] = availableFuelTypes.map(
      (fuel) => ({
        id: fuel.id,
        name: fuel.name,
        slug: fuel.slug,
        badgeColor: fuel.badge_color ?? undefined,
      }),
    );

    /*
     * Final response.
     */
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

      fuels,

      availableFuels,

      services: pumpServicesList,

      photos,

      isVerified: pump.status === "verified",
    };
  },
};
