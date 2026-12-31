"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ArrowLeft, Menu, X } from "lucide-react";

import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { useAuth } from "@/features/auth/hooks/use-auth";

const primaryNav = [
  { href: "/admin/dashboard", label: "Dashboard", exact: true },
  { href: "/admin/verification", label: "Verification", exact: false },
  { href: "/admin/edits", label: "Suggested Edits", exact: false },
  { href: "/admin/users", label: "Users", exact: false },
  { href: "/admin/reports", label: "Reports", exact: false },
];

const masterNav = [
  { href: "/admin/companies", label: "Companies", exact: false },
  { href: "/admin/fuel-types", label: "Fuel Types", exact: false },
  { href: "/admin/services", label: "Services", exact: false },
  { href: "/admin/prices", label: "Prices", exact: false },
];

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { loading, isAuthenticated, profile } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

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

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading admin panel...</p>
      </div>
    );
  }

  if (!isAuthenticated || profile?.role !== "super_admin") {
    return null;
  }

  const isActive = (href: string, exact: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-background px-4 md:hidden">
        <div>
          <span className="font-semibold">FuelFinder</span>
          <span className="ml-2 text-xs text-muted-foreground">Admin</span>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border"
            aria-label="Toggle admin menu"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-b bg-background p-4 md:hidden">
          <nav className="space-y-1">
            {primaryNav.map((item) => (
              <AdminNavItem
                key={item.href}
                href={item.href}
                label={item.label}
                active={isActive(item.href, item.exact)}
                onClick={() => setMobileMenuOpen(false)}
              />
            ))}
            <div className="my-3 border-t" />
            {masterNav.map((item) => (
              <AdminNavItem
                key={item.href}
                href={item.href}
                label={item.label}
                active={isActive(item.href, item.exact)}
                onClick={() => setMobileMenuOpen(false)}
              />
            ))}
            <div className="my-3 border-t" />
            <Link
              href="/explore"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to site
            </Link>
          </nav>
        </div>
      )}

      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r bg-background md:block">
          <div className="sticky top-0 flex h-screen flex-col">
            <div className="border-b px-6 py-5">
              <h1 className="text-lg font-semibold">FuelFinder</h1>
              <p className="text-sm text-muted-foreground">Admin Panel</p>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto p-4">
              {primaryNav.map((item) => (
                <AdminNavItem
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  active={isActive(item.href, item.exact)}
                />
              ))}

              <div className="my-4 border-t" />

              {masterNav.map((item) => (
                <AdminNavItem
                  key={item.href}
                  href={item.href}
                  label={item.label}
                  active={isActive(item.href, item.exact)}
                />
              ))}

              <div className="my-4 border-t" />

              <Link
                href="/explore"
                className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to site
              </Link>
            </nav>

            <div className="flex items-center justify-between gap-2 border-t p-4">
              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">Signed in as</p>
                <p className="mt-1 truncate text-sm font-medium">
                  {profile?.display_name ?? profile?.email}
                </p>
                <p className="text-xs text-muted-foreground">Super Admin</p>
              </div>
              <ThemeToggle />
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
  onClick?: () => void;
}

function AdminNavItem({ href, label, active, onClick }: AdminNavItemProps) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`block rounded-md px-3 py-2 text-sm font-medium transition-colors ${
        active ? "bg-primary text-primary-foreground" : "hover:bg-muted"
      }`}
    >
      {label}
    </Link>
  );
}
