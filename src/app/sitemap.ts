import type { MetadataRoute } from "next";

import { siteConfig } from "@/config/site";
import { createClient } from "@supabase/supabase-js";

function toSlug(name: string) {
  return encodeURIComponent(
    name
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-"),
  );
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = siteConfig.url.replace(/\/$/, "");
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: now, changeFrequency: "daily", priority: 1 },
    {
      url: `${baseUrl}/explore`,
      lastModified: now,
      changeFrequency: "hourly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/leaderboard`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.6,
    },
    {
      url: `${baseUrl}/add-pump`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return staticRoutes;
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);

    const [
      { data: pumps = [] },
      { data: companies = [] },
      { data: fuelTypes = [] },
      { data: cities = [] },
      { data: states = [] },
    ] = await Promise.all([
      supabase
        .from("pumps")
        .select("id, updated_at")
        .eq("is_active", true)
        .eq("status", "verified")
        .limit(1000),
      supabase.from("companies").select("slug").eq("is_active", true),
      supabase.from("fuel_types").select("slug").eq("is_active", true),
      supabase.from("cities").select("name").eq("is_active", true),
      supabase.from("states").select("name").eq("is_active", true),
    ]);

    const dynamicRoutes: MetadataRoute.Sitemap = [
      ...(pumps ?? []).map((pump) => ({
        url: `${baseUrl}/pumps/${pump.id}`,
        lastModified: pump.updated_at ? new Date(pump.updated_at) : now,
        changeFrequency: "daily" as const,
        priority: 0.8,
      })),
      ...(companies ?? []).map((company) => ({
        url: `${baseUrl}/company/${encodeURIComponent(company.slug)}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
      ...(fuelTypes ?? []).map((fuel) => ({
        url: `${baseUrl}/fuel/${encodeURIComponent(fuel.slug)}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
      ...(cities ?? []).map((city) => ({
        url: `${baseUrl}/city/${toSlug(city.name)}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.7,
      })),
      ...(states ?? []).map((state) => ({
        url: `${baseUrl}/state/${toSlug(state.name)}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: 0.6,
      })),
    ];

    return [...staticRoutes, ...dynamicRoutes];
  } catch {
    return staticRoutes;
  }
}
