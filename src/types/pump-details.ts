import type { Database } from "@/lib/supabase/database";

type Pump = Database["public"]["Tables"]["pumps"]["Row"];

export interface PumpDetailsCompany {
  id: string;
  name: string;
  logoUrl?: string;
}

export interface PumpDetailsCity {
  id: string;
  name: string;
}

export interface PumpDetailsFuel {
  id: string;
  pumpFuelId: string;
  name: string;
  slug: string;
  badgeColor?: string;
  fuelCode?: string | null;
  ethanolPercentage?: number | null;
  octaneRating?: number | null;
}

export interface PumpDetailsAvailableFuel {
  id: string;
  name: string;
  slug: string;
  badgeColor?: string;
}

export interface PumpDetailsService {
  id: string;
  pumpServiceId: string;
  name: string;
  slug: string;
  icon?: string;
}

export interface PumpDetailsData {
  pump: Pump;

  company: PumpDetailsCompany | null;
  city: PumpDetailsCity | null;

  // Fuels currently assigned to this pump
  fuels: PumpDetailsFuel[];

  // Fuels allowed by this pump's company
  availableFuels: PumpDetailsAvailableFuel[];

  // Services currently assigned to this pump
  services: PumpDetailsService[];

  photos: Database["public"]["Tables"]["photos"]["Row"][];

  isVerified: boolean;
}
