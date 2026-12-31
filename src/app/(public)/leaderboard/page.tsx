import type { Metadata } from "next";
import { Award, ShieldCheck, Trophy, UserRound } from "lucide-react";

import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Contributor Leaderboard",
  description:
    "Top community contributors helping keep FuelFinder accurate and up to date.",
};

export default async function LeaderboardPage() {
  const supabase = await createClient();

  const { data: users = [] } = await supabase
    .from("users")
    .select(
      "id, display_name, username, contribution_score, reputation, is_verified",
    )
    .order("contribution_score", { ascending: false })
    .limit(25);

  const contributors = users ?? [];

  return (
    <main className="container mx-auto max-w-4xl px-4 py-10">
      <div className="mb-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Trophy className="h-6 w-6" />
        </div>
        <h1 className="text-3xl font-bold tracking-tight">
          Contributor Leaderboard
        </h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">
          Recognizing the drivers who submit stations, report fuel availability,
          and keep FuelFinder accurate for everyone.
        </p>
      </div>

      {contributors.length === 0 ? (
        <div className="rounded-2xl border border-dashed bg-card p-12 text-center text-sm text-muted-foreground">
          No contributors yet. Be the first to submit a station!
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card">
          <div className="divide-y">
            {contributors.map((contributor, index) => {
              const rank = index + 1;
              const isTopThree = rank <= 3;

              return (
                <div
                  key={contributor.id}
                  className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-muted/30"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                        rank === 1
                          ? "bg-amber-500/20 text-amber-500"
                          : rank === 2
                            ? "bg-slate-400/20 text-slate-400"
                            : rank === 3
                              ? "bg-orange-700/20 text-orange-500"
                              : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {isTopThree ? <Award className="h-4 w-4" /> : rank}
                    </span>

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                      <UserRound className="h-5 w-5" />
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-semibold">
                          {contributor.display_name ||
                            contributor.username ||
                            "FuelFinder Driver"}
                        </p>
                        {contributor.is_verified && (
                          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-500" />
                        )}
                      </div>
                      {contributor.username && (
                        <p className="truncate text-xs text-muted-foreground">
                          @{contributor.username}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-lg font-bold text-primary">
                      {contributor.contribution_score ?? 0}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {contributor.reputation ?? 0} rep
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </main>
  );
}
