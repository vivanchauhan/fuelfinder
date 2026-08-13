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
  name: string;
  slug: string;
  badgeColor?: string;
}

export interface PumpDetailsService {
  id: string;
  name: string;
  slug: string;
  icon?: string;
}

export interface PumpDetailsData {
  pump: Pump;

  company: PumpDetailsCompany | null;
  city: PumpDetailsCity | null;

  fuels: PumpDetailsFuel[];
  services: PumpDetailsService[];

  isVerified: boolean;
}
