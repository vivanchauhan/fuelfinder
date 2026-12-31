import type { Metadata } from "next";

import { StationBrowseGrid } from "@/components/shared/StationBrowseGrid";
import { createClient } from "@/lib/supabase/server";

interface CompanyPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: CompanyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: company } = await supabase
    .from("companies")
    .select("name")
    .eq("slug", slug)
    .maybeSingle();

  const name = company?.name ?? slug.replace(/-/g, " ");

  return {
    title: `${name} Fuel Stations | FuelFinder`,
    description: `Browse verified ${name} fuel stations, available fuels, and amenities.`,
  };
}

export default async function CompanyPage({ params }: CompanyPageProps) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: company } = await supabase
    .from("companies")
    .select("id, name")
    .eq("slug", slug)
    .maybeSingle();

  const { data: pumps = [] } = company
    ? await supabase
        .from("pumps")
        .select("id, name, address, status")
        .eq("company_id", company.id)
        .eq("is_active", true)
        .eq("status", "verified")
        .order("name", { ascending: true })
    : { data: [] };

  const displayName = company?.name ?? slug.replace(/-/g, " ");

  return (
    <StationBrowseGrid
      title={`${displayName} stations`}
      description={`${pumps?.length ?? 0} verified ${displayName} stations.`}
      pumps={pumps ?? []}
    />
  );
}
