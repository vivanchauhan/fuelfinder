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

  company: PumpDiscoveryCompany;
  city: PumpDiscoveryCity;

  fuels: PumpDiscoveryFuel[];
  services: PumpDiscoveryService[];

  isVerified: boolean;
}
