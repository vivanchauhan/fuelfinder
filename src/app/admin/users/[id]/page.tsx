"use client";

import Link from "next/link";
import { use, useState } from "react";

import {
  ArrowLeft,
  CheckCircle2,
  Mail,
  Shield,
  UserRound,
  XCircle,
} from "lucide-react";

import {
  useAdminUser,
  useUpdateAdminUserRole,
  useUpdateAdminUserVerification,
} from "@/features/admin/hooks";

interface AdminUserPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function AdminUserPage({ params }: AdminUserPageProps) {
  const { id } = use(params);

  const { data: user, isLoading, error } = useAdminUser(id);

  const updateRole = useUpdateAdminUserRole();
  const updateVerification = useUpdateAdminUserVerification();

  const [selectedRole, setSelectedRole] = useState<
    "user" | "admin" | "super_admin" | null
  >(null);

  if (isLoading) {
    return (
      <main className="p-6">
        <div className="mx-auto max-w-4xl space-y-6">
          <div className="h-5 w-32 animate-pulse rounded bg-muted" />

          <div className="h-32 animate-pulse rounded-xl bg-muted" />

          <div className="h-64 animate-pulse rounded-xl bg-muted" />
        </div>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="p-6">
        <div className="mx-auto max-w-4xl">
          <Link
            href="/admin/users"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Users
          </Link>

          <div className="mt-6 rounded-xl border p-8 text-center">
            <h1 className="text-xl font-semibold">User not found</h1>

            <p className="mt-2 text-sm text-muted-foreground">
              {error?.message || "This user could not be loaded."}
            </p>
          </div>
        </div>
      </main>
    );
  }

  const userId = user.id;

  const currentRole =
    user.role === "admin" || user.role === "super_admin" ? user.role : "user";

  const effectiveRole = selectedRole ?? currentRole;

  const roleChanged = effectiveRole !== currentRole;

  const isUpdatingRole = updateRole.isPending;

  const isUpdatingVerification = updateVerification.isPending;

  function handleRoleChange(value: "user" | "admin" | "super_admin") {
    setSelectedRole(value);
  }

  function handleSaveRole() {
    if (!roleChanged) return;

    updateRole.mutate({
      userId,
      role: effectiveRole,
    });
  }

  function handleVerificationChange(value: boolean) {
    updateVerification.mutate({
      userId,
      isVerified: value,
    });
  }

  return (
    <main className="p-6">
      <div className="mx-auto w-full max-w-4xl">
        {/* Back */}
        <Link
          href="/admin/users"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Users
        </Link>

        {/* Header */}
        <div className="mt-6 rounded-xl border bg-background p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted">
              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt=""
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound className="h-9 w-9 text-muted-foreground" />
              )}
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-semibold">
                  {user.display_name || "Unnamed user"}
                </h1>

                <RoleBadge role={currentRole} />
              </div>

              {user.username && (
                <p className="mt-1 text-sm text-muted-foreground">
                  @{user.username}
                </p>
              )}

              {user.email && (
                <div className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                  <Mail className="h-4 w-4" />
                  {user.email}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Profile information */}
        <section className="mt-6 rounded-xl border bg-background p-6">
          <h2 className="text-lg font-semibold">Profile information</h2>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <InfoItem label="Display name" value={user.display_name || "—"} />

            <InfoItem
              label="Username"
              value={user.username ? `@${user.username}` : "—"}
            />

            <InfoItem label="Email" value={user.email || "—"} />

            <InfoItem
              label="Joined"
              value={
                user.created_at
                  ? new Date(user.created_at).toLocaleDateString()
                  : "—"
              }
            />

            <InfoItem
              label="Contribution score"
              value={String(user.contribution_score ?? 0)}
            />

            <InfoItem label="Reputation" value={String(user.reputation ?? 0)} />
          </div>

          {user.bio && (
            <div className="mt-5 border-t pt-5">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Bio
              </p>

              <p className="mt-2 whitespace-pre-wrap text-sm">{user.bio}</p>
            </div>
          )}
        </section>

        {/* Verification */}
        <section className="mt-6 rounded-xl border bg-background p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold">User verification</h2>

              <p className="mt-1 text-sm text-muted-foreground">
                Control whether this user&apos;s profile is verified.
              </p>
            </div>

            {user.is_verified ? (
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-green-100 px-3 py-1.5 text-sm font-medium text-green-700">
                <CheckCircle2 className="h-4 w-4" />
                Verified
              </span>
            ) : (
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-sm font-medium text-muted-foreground">
                <XCircle className="h-4 w-4" />
                Not verified
              </span>
            )}
          </div>

          <div className="mt-5">
            {user.is_verified ? (
              <button
                type="button"
                onClick={() => handleVerificationChange(false)}
                disabled={isUpdatingVerification}
                className="rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isUpdatingVerification ? "Updating..." : "Remove verification"}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleVerificationChange(true)}
                disabled={isUpdatingVerification}
                className="rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isUpdatingVerification ? "Updating..." : "Verify user"}
              </button>
            )}
          </div>

          {updateVerification.error && (
            <ErrorMessage message={updateVerification.error.message} />
          )}
        </section>

        {/* Role management */}
        <section className="mt-6 rounded-xl border bg-background p-6">
          <div>
            <h2 className="font-semibold">Role management</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              Change the permissions level assigned to this user.
            </p>
          </div>

          <div className="mt-5 max-w-md">
            <label htmlFor="user-role" className="text-sm font-medium">
              Role
            </label>

            <select
              id="user-role"
              value={effectiveRole}
              onChange={(event) =>
                handleRoleChange(
                  event.target.value as "user" | "admin" | "super_admin",
                )
              }
              disabled={isUpdatingRole}
              className="mt-2 h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring/20"
            >
              <option value="user">User</option>
              <option value="admin">Admin</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>

          {roleChanged && (
            <div className="mt-5 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4">
              <p className="text-sm font-medium">Role change pending</p>

              <p className="mt-1 text-sm text-muted-foreground">
                You are changing this user&apos;s role from{" "}
                <strong>{formatRole(currentRole)}</strong> to{" "}
                <strong>{formatRole(effectiveRole)}</strong>.
              </p>

              <button
                type="button"
                onClick={handleSaveRole}
                disabled={isUpdatingRole}
                className="mt-3 rounded-md border px-4 py-2 text-sm font-medium transition-colors hover:bg-background disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isUpdatingRole ? "Saving..." : "Save role"}
              </button>
            </div>
          )}

          {updateRole.error && (
            <ErrorMessage message={updateRole.error.message} />
          )}
        </section>
      </div>
    </main>
  );
}

function RoleBadge({ role }: { role: "user" | "admin" | "super_admin" }) {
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

function formatRole(role: "user" | "admin" | "super_admin") {
  if (role === "super_admin") return "Super Admin";
  if (role === "admin") return "Admin";
  return "User";
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-medium">{value}</p>
    </div>
  );
}

function ErrorMessage({ message }: { message: string }) {
  return (
    <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 p-3">
      <p className="text-sm text-destructive">{message}</p>
    </div>
  );
}
