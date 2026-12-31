import type { Metadata } from "next";
import "./globals.css";

import AuthProvider from "@/providers/AuthProvider";
import QueryProvider from "@/providers/query-provider";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/providers/theme-provider";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: "FuelFinder — Find Verified Fuel Stations",
    template: "%s | FuelFinder",
  },
  description:
    "Discover verified petrol, diesel, CNG, and EV fuel stations across India with live community availability votes and amenities.",
  openGraph: {
    type: "website",
    siteName: "FuelFinder",
    title: "FuelFinder — Find Verified Fuel Stations",
    description:
      "Discover verified fuel stations by brand, fuel type, city, and amenities.",
  },
  twitter: {
    card: "summary_large_image",
    title: "FuelFinder — Find Verified Fuel Stations",
    description:
      "Discover verified fuel stations by brand, fuel type, city, and amenities.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-background font-sans text-foreground antialiased">
        <ThemeProvider>
          <QueryProvider>
            <AuthProvider>
              {children}
              <Toaster richColors position="top-right" />
            </AuthProvider>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
