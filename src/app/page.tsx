import Link from "next/link";
import { Fuel, MapPin, Plus, Search, ShieldCheck } from "lucide-react";

import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="border-b bg-muted/20">
          <div className="container mx-auto px-4 py-20 md:py-28">
            <div className="mx-auto max-w-3xl text-center">
              <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <Fuel className="h-3.5 w-3.5" />
                Find Pure · Ethanol-Free (E0) Petrol
              </div>

              <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
                Find pure, ethanol-free petrol near you.
              </h1>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
                Locate verified stations stocking E0 100-octane petrol (XP100,
                poWer100, Speed100, Shell V-Power) — plus live availability
                votes, prices, and amenities.
              </p>

              <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                <Link
                  href="/explore"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground shadow-xs transition-colors hover:bg-primary/90"
                >
                  <Search className="h-4 w-4" />
                  Explore stations
                </Link>

                <Link
                  href="/add-pump"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md border bg-background px-6 text-sm font-medium transition-colors hover:bg-muted"
                >
                  <Plus className="h-4 w-4" />
                  Add a station
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Highlights */}
        <section className="container mx-auto px-4 py-16 md:py-20">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Built for everyday drivers
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Everything you need to find a reliable station before you pull off
              the road.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <FeatureCard
              icon={Search}
              title="Smart filtering"
              description="Search and filter verified stations by fuel brand, city, fuel type, and available amenities."
            />
            <FeatureCard
              icon={MapPin}
              title="Map & coordinates"
              description="Pin exact station locations when submitting and switch between list and interactive map views."
            />
            <FeatureCard
              icon={ShieldCheck}
              title="Admin verified"
              description="Every submitted station goes through moderation before appearing in the public directory."
            />
          </div>
        </section>

        {/* CTA Banner */}
        <section className="border-t bg-muted/20">
          <div className="container mx-auto px-4 py-14 text-center">
            <h2 className="text-2xl font-bold tracking-tight">
              Know a station that&apos;s missing?
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
              Add it in under two minutes with fuels, services, photos, and
              exact coordinates.
            </p>
            <Link
              href="/add-pump"
              className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Plus className="h-4 w-4" />
              Submit a fuel station
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Fuel;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-xl border bg-background p-6 transition-shadow hover:shadow-sm">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 font-semibold">{title}</h3>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        {description}
      </p>
    </div>
  );
}
