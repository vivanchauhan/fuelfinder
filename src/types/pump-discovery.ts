export interface PumpDiscoveryCompany {
  id: string;
  name: string;
  logoUrl?: string;
}

export interface PumpDiscoveryCity {
  id: string;
  name: string;
}

export interface PumpDiscoveryFuel {
  id: string;
  name: string;
  slug: string;
  badgeColor?: string;
  fuelCode?: string | null;
  ethanolPercentage?: number | null;
  octaneRating?: number | null;
}

export interface PumpDiscoveryService {
  id: string;
  name: string;
  slug: string;
  icon?: string;
}

export interface PumpDiscoveryData {
  id: string;
  name: string;
  address: string;
  coverPhoto?: string;
  latitude?: number | null;
  longitude?: number | null;
  mapsUrl?: string | null;
  distanceKm?: number;

  company: PumpDiscoveryCompany;
  city: PumpDiscoveryCity;

  fuels: PumpDiscoveryFuel[];
  services: PumpDiscoveryService[];

  isVerified: boolean;
}
