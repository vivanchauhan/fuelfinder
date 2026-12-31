"use client";

import { FormEvent, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { CompanyService } from "@/services";
import type { Database } from "@/lib/supabase/database";

type Company = Database["public"]["Tables"]["companies"]["Row"];

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AdminCompaniesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Company | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [shortName, setShortName] = useState("");
  const [brandColor, setBrandColor] = useState("");
  const [website, setWebsite] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [isActive, setIsActive] = useState(true);

  const { data: companies = [], isLoading, error } = useQuery({
    queryKey: ["admin", "companies"],
    queryFn: CompanyService.getAll,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return companies;
    return companies.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q) ||
        c.short_name?.toLowerCase().includes(q),
    );
  }, [companies, search]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || toSlug(name),
        short_name: shortName.trim() || null,
        brand_color: brandColor.trim() || null,
        website: website.trim() || null,
        logo_url: logoUrl.trim() || null,
        is_active: isActive,
      };

      if (editing) {
        return CompanyService.update(editing.id, payload);
      }
      return CompanyService.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "companies"] });
      toast.success(editing ? "Company updated." : "Company created.");
      resetForm();
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Failed to save company."),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, next }: { id: string; next: boolean }) =>
      CompanyService.update(id, { is_active: next }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "companies"] });
      toast.success("Company status updated.");
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Failed to update status."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => CompanyService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "companies"] });
      toast.success("Company deleted.");
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Failed to delete company."),
  });

  function resetForm() {
    setEditing(null);
    setShowForm(false);
    setName("");
    setSlug("");
    setShortName("");
    setBrandColor("");
    setWebsite("");
    setLogoUrl("");
    setIsActive(true);
  }

  function startEdit(company: Company) {
    setEditing(company);
    setShowForm(true);
    setName(company.name);
    setSlug(company.slug);
    setShortName(company.short_name ?? "");
    setBrandColor(company.brand_color ?? "");
    setWebsite(company.website ?? "");
    setLogoUrl(company.logo_url ?? "");
    setIsActive(company.is_active ?? true);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      toast.error("Company name is required.");
      return;
    }
    saveMutation.mutate();
  }

  return (
    <main className="p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Companies</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage fuel brand companies.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowForm(true);
            }}
            className="inline-flex w-fit items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Add company
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border bg-background p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">
                {editing ? "Edit company" : "New company"}
              </h2>
              <button
                type="button"
                onClick={resetForm}
                className="rounded p-1 hover:bg-muted"
                aria-label="Close form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Name *">
                <input
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!editing) setSlug(toSlug(e.target.value));
                  }}
                  placeholder="Indian Oil"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  required
                />
              </Field>
              <Field label="Slug *">
                <input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="indian-oil"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  required
                />
              </Field>
              <Field label="Short name">
                <input
                  value={shortName}
                  onChange={(e) => setShortName(e.target.value)}
                  placeholder="IOCL"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </Field>
              <Field label="Brand color">
                <input
                  value={brandColor}
                  onChange={(e) => setBrandColor(e.target.value)}
                  placeholder="#F37021"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </Field>
              <Field label="Website">
                <input
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://example.com"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </Field>
              <Field label="Logo URL">
                <input
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://..."
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </Field>
            </div>

            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              Active
            </label>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
              >
                {saveMutation.isPending
                  ? "Saving..."
                  : editing
                    ? "Save changes"
                    : "Create company"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="rounded-md border px-4 py-2 text-sm font-medium hover:bg-muted"
              >
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search companies..."
            className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm"
          />
        </div>

        {isLoading ? (
          <div className="rounded-xl border bg-background p-8 text-center text-sm text-muted-foreground">
            Loading companies...
          </div>
        ) : error ? (
          <div className="rounded-xl border border-destructive/30 bg-destructive/10 p-5 text-sm text-destructive">
            {error.message}
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border bg-background">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/40">
                  <tr>
                    <th className="px-5 py-3 text-left font-medium">Name</th>
                    <th className="px-5 py-3 text-left font-medium">Slug</th>
                    <th className="px-5 py-3 text-left font-medium">Short</th>
                    <th className="px-5 py-3 text-left font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((company) => (
                    <tr
                      key={company.id}
                      className="border-b last:border-0 hover:bg-muted/30"
                    >
                      <td className="px-5 py-3 font-medium">
                        <div className="flex items-center gap-2">
                          {company.brand_color && (
                            <span
                              className="h-3 w-3 rounded-full border"
                              style={{ backgroundColor: company.brand_color }}
                            />
                          )}
                          {company.name}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {company.slug}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {company.short_name || "—"}
                      </td>
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            toggleMutation.mutate({
                              id: company.id,
                              next: !(company.is_active ?? true),
                            })
                          }
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            company.is_active
                              ? "bg-green-100 text-green-700"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {company.is_active ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(company)}
                            className="rounded p-1.5 hover:bg-muted"
                            aria-label={`Edit ${company.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (
                                window.confirm(`Delete "${company.name}"?`)
                              ) {
                                deleteMutation.mutate(company.id);
                              }
                            }}
                            className="rounded p-1.5 text-destructive hover:bg-destructive/10"
                            aria-label={`Delete ${company.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr>
                      <td
                        colSpan={5}
                        className="px-5 py-10 text-center text-muted-foreground"
                      >
                        No companies found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{label}</span>
      {children}
    </label>
  );
}
