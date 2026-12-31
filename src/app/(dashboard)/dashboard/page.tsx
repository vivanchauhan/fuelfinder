"use client";

import Link from "next/link";
import { ArrowRight, Bookmark, Fuel, Plus } from "lucide-react";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { useMyPumps } from "@/features/pumps/hooks/queries";
import { useSavedPumps } from "@/features/saved-pumps/hooks/queries";

export default function DashboardPage() {
  const { user, profile, loading } = useAuth();
  const userId = user?.id ?? "";

  const { data: myPumps = [], isLoading: myPumpsLoading } = useMyPumps(userId);
  const { data: savedPumps = [], isLoading: savedLoading } =
    useSavedPumps(userId);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="h-28 animate-pulse rounded-xl bg-muted" />
          <div className="h-28 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-xl border bg-background p-8 text-center">
        <h1 className="text-xl font-semibold">Sign in required</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Please sign in to view your dashboard.
        </p>
        <Link
          href="/login"
          className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const pendingCount = myPumps.filter((p) => p.status === "pending").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Welcome back{profile?.display_name ? `, ${profile.display_name}` : ""}
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Track your submitted fuel stations and saved bookmarks.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/my-pumps"
          className="rounded-xl border bg-background p-5 transition-colors hover:bg-muted/40"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              Submitted stations
            </span>
            <Fuel className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="mt-3 text-3xl font-semibold">
            {myPumpsLoading ? "—" : myPumps.length}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {pendingCount} pending review
          </p>
        </Link>

        <Link
          href="/saved"
          className="rounded-xl border bg-background p-5 transition-colors hover:bg-muted/40"
        >
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">
              Saved stations
            </span>
            <Bookmark className="h-4 w-4 text-muted-foreground" />
          </div>
          <p className="mt-3 text-3xl font-semibold">
            {savedLoading ? "—" : savedPumps.length}
          </p>
          <span className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-primary">
            View saved stations
            <ArrowRight className="h-3 w-3" />
          </span>
        </Link>
      </div>

      <section className="rounded-xl border bg-background p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Quick actions</h2>
        </div>

        <div className="mt-4 flex flex-wrap gap-3">
          <Link
            href="/add-pump"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Add a station
          </Link>
          <Link
            href="/my-pumps"
            className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            View my submissions
          </Link>
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
          >
            Edit profile
          </Link>
        </div>
      </section>
    </div>
  );
}
