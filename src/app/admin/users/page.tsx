"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckCircle2, Search, Shield, UserRound, XCircle } from "lucide-react";

import { useAdminUsers } from "@/features/admin/hooks/queries";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");

  const { data: users = [], isLoading, error } = useAdminUsers();

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return users;

    return users.filter((user) => {
      return (
        user.display_name?.toLowerCase().includes(query) ||
        user.username?.toLowerCase().includes(query) ||
        user.email?.toLowerCase().includes(query)
      );
    });
  }, [users, search]);

  return (
    <main className="p-6">
      <div className="mx-auto w-full max-w-7xl">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-semibold">Users</h1>

          <p className="mt-2 text-sm text-muted-foreground">
            Manage FuelFinder users.
          </p>
        </div>

        {/* Search */}
        <div className="mt-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by name, username or email..."
              className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20"
            />
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="mt-6 rounded-xl border">
            <div className="space-y-4 p-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-12 animate-pulse rounded-md bg-muted"
                />
              ))}
            </div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="mt-6 rounded-xl border border-destructive/30 bg-destructive/10 p-5">
            <p className="font-medium text-destructive">Failed to load users</p>

            <p className="mt-1 text-sm text-destructive/90">{error.message}</p>
          </div>
        )}

        {/* Users */}
        {!isLoading && !error && (
          <div className="mt-6 overflow-hidden rounded-xl border bg-background">
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/40">
                  <tr>
                    <th className="px-5 py-3 text-left font-medium">User</th>

                    <th className="px-5 py-3 text-left font-medium">Role</th>

                    <th className="px-5 py-3 text-left font-medium">
                      Verified
                    </th>

                    <th className="px-5 py-3 text-left font-medium">
                      Contributions
                    </th>

                    <th className="px-5 py-3 text-left font-medium">
                      Reputation
                    </th>

                    <th className="px-5 py-3 text-left font-medium">Joined</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredUsers.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b last:border-0 hover:bg-muted/30"
                    >
                      <td className="px-5 py-4">
                        <Link
                          href={`/admin/users/${user.id}`}
                          className="flex items-center gap-3 hover:opacity-80"
                        >
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted">
                            {user.avatar_url ? (
                              <img
                                src={user.avatar_url}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <UserRound className="h-4 w-4 text-muted-foreground" />
                            )}
                          </div>

                          <div className="min-w-0">
                            <p className="truncate font-medium">
                              {user.display_name || "Unnamed user"}
                            </p>

                            <p className="truncate text-xs text-muted-foreground">
                              {user.username
                                ? `@${user.username}`
                                : user.email || user.id}
                            </p>
                          </div>
                        </Link>
                      </td>

                      <td className="px-5 py-4">
                        <RoleBadge role={user.role} />
                      </td>

                      <td className="px-5 py-4">
                        {user.is_verified ? (
                          <span className="inline-flex items-center gap-1.5 text-green-600">
                            <CheckCircle2 className="h-4 w-4" />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                            <XCircle className="h-4 w-4" />
                            No
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        {user.contribution_score ?? 0}
                      </td>

                      <td className="px-5 py-4">{user.reputation ?? 0}</td>

                      <td className="px-5 py-4 text-muted-foreground">
                        {user.created_at
                          ? new Date(user.created_at).toLocaleDateString()
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y md:hidden">
              {filteredUsers.map((user) => (
                <Link
                  key={user.id}
                  href={`/admin/users/${user.id}`}
                  className="block space-y-4 p-4 transition-colors hover:bg-muted/30"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted">
                      {user.avatar_url ? (
                        <img
                          src={user.avatar_url}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <UserRound className="h-5 w-5 text-muted-foreground" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate font-medium">
                        {user.display_name || "Unnamed user"}
                      </p>

                      <p className="truncate text-xs text-muted-foreground">
                        {user.username
                          ? `@${user.username}`
                          : user.email || user.id}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-xs text-muted-foreground">Role</p>

                      <div className="mt-1">
                        <RoleBadge role={user.role} />
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">Verified</p>

                      <p className="mt-1 font-medium">
                        {user.is_verified ? "Yes" : "No"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Contributions
                      </p>

                      <p className="mt-1 font-medium">
                        {user.contribution_score ?? 0}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-muted-foreground">
                        Reputation
                      </p>

                      <p className="mt-1 font-medium">{user.reputation ?? 0}</p>
                    </div>
                  </div>
                </Link>
              ))}

              {filteredUsers.length === 0 && (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No users found.
                </div>
              )}
            </div>

            {/* Desktop empty state */}
            {filteredUsers.length === 0 && (
              <div className="hidden p-10 text-center text-sm text-muted-foreground md:block">
                No users found.
              </div>
            )}
          </div>
        )}

        {/* Result count */}
        {!isLoading && !error && users.length > 0 && (
          <p className="mt-3 text-xs text-muted-foreground">
            Showing {filteredUsers.length} of {users.length} users
          </p>
        )}
      </div>
    </main>
  );
}

function RoleBadge({ role }: { role: string | null }) {
  if (role === "super_admin") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-2.5 py-1 text-xs font-medium text-purple-700">
        <Shield className="h-3.5 w-3.5" />
        Super Admin
      </span>
    );
  }

  if (role === "admin") {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-2.5 py-1 text-xs font-medium text-blue-700">
        <Shield className="h-3.5 w-3.5" />
        Admin
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium">
      <UserRound className="h-3.5 w-3.5" />
      User
    </span>
  );
}
