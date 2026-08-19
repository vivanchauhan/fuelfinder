"use client";

import { ReactNode, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useAuth } from "@/features/auth/hooks/use-auth";

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { loading, isAuthenticated, profile } = useAuth();

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);

      return;
    }

    if (profile?.role !== "super_admin") {
      router.replace("/explore");
    }
  }, [loading, isAuthenticated, profile, pathname, router]);

  /*
   * Don't render admin content while authentication/
   * authorization is being determined.
   */
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading admin panel...</p>
      </div>
    );
  }

  /*
   * Prevent protected content from flashing before redirect.
   */
  if (!isAuthenticated || profile?.role !== "super_admin") {
    return null;
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r bg-background md:block">
          <div className="sticky top-0 flex h-screen flex-col">
            {/* Header */}
            <div className="border-b px-6 py-5">
              <h1 className="text-lg font-semibold">FuelFinder</h1>

              <p className="text-sm text-muted-foreground">Admin Panel</p>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 p-4">
              <AdminNavItem
                href="/admin/dashboard"
                label="Dashboard"
                active={pathname === "/admin/dashboard"}
              />

              <AdminNavItem
                href="/admin/verification"
                label="Verification"
                active={pathname.startsWith("/admin/verification")}
              />

              <AdminNavItem
                href="/admin/users"
                label="Users"
                active={pathname.startsWith("/admin/users")}
              />

              <AdminNavItem
                href="/admin/reports"
                label="Reports"
                active={pathname.startsWith("/admin/reports")}
              />

              <div className="my-4 border-t" />

              <AdminNavItem
                href="/admin/companies"
                label="Companies"
                active={pathname.startsWith("/admin/companies")}
              />

              <AdminNavItem
                href="/admin/fuel-types"
                label="Fuel Types"
                active={pathname.startsWith("/admin/fuel-types")}
              />

              <AdminNavItem
                href="/admin/services"
                label="Services"
                active={pathname.startsWith("/admin/services")}
              />

              <AdminNavItem
                href="/admin/prices"
                label="Prices"
                active={pathname.startsWith("/admin/prices")}
              />
            </nav>

            {/* Footer */}
            <div className="border-t p-4">
              <p className="text-xs text-muted-foreground">Signed in as</p>

              <p className="mt-1 truncate text-sm font-medium">
                {profile?.display_name ?? profile?.email}
              </p>

              <p className="text-xs text-muted-foreground">Super Admin</p>
            </div>
          </div>
        </aside>

        {/* Main content */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

interface AdminNavItemProps {
  href: string;
  label: string;
  active: boolean;
}

function AdminNavItem({ href, label, active }: AdminNavItemProps) {
  return (
    <Link
      href={href}
      className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
        active ? "bg-primary text-primary-foreground" : "hover:bg-muted"
      }`}
    >
      {label}
    </Link>
  );
}
