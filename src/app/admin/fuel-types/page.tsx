"use client";

import { FormEvent, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { FuelCategoryService, FuelTypeService } from "@/services";
import type { Database } from "@/lib/supabase/database";

type FuelType = Database["public"]["Tables"]["fuel_types"]["Row"];

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AdminFuelTypesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<FuelType | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [fuelCategoryId, setFuelCategoryId] = useState("");
  const [fuelCode, setFuelCode] = useState("");
  const [badgeColor, setBadgeColor] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [isPremium, setIsPremium] = useState(false);
  const [isActive, setIsActive] = useState(true);

  const { data: fuelTypes = [], isLoading, error } = useQuery({
    queryKey: ["admin", "fuel-types"],
    queryFn: FuelTypeService.getAllForAdmin,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["admin", "fuel-categories"],
    queryFn: FuelCategoryService.getFuelCategories,
  });

  const categoryMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return fuelTypes;
    return fuelTypes.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.slug.toLowerCase().includes(q) ||
        f.fuel_code?.toLowerCase().includes(q),
    );
  }, [fuelTypes, search]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || toSlug(name),
        fuel_category_id: fuelCategoryId,
        fuel_code: fuelCode.trim() || null,
        badge_color: badgeColor.trim() || null,
        display_order: Number(displayOrder) || 0,
        is_premium: isPremium,
        is_active: isActive,
      };

      if (editing) {
        return FuelTypeService.update(editing.id, payload);
      }
      return FuelTypeService.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "fuel-types"] });
      toast.success(editing ? "Fuel type updated." : "Fuel type created.");
      resetForm();
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Failed to save fuel type.",
      ),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, next }: { id: string; next: boolean }) =>
      FuelTypeService.update(id, { is_active: next }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "fuel-types"] });
      toast.success("Fuel type status updated.");
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Failed to update status."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => FuelTypeService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "fuel-types"] });
      toast.success("Fuel type deleted.");
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Failed to delete fuel type.",
      ),
  });

  function resetForm() {
    setEditing(null);
    setShowForm(false);
    setName("");
    setSlug("");
    setFuelCategoryId(categories[0]?.id ?? "");
    setFuelCode("");
    setBadgeColor("");
    setDisplayOrder("0");
    setIsPremium(false);
    setIsActive(true);
  }

  function startEdit(fuelType: FuelType) {
    setEditing(fuelType);
    setShowForm(true);
    setName(fuelType.name);
    setSlug(fuelType.slug);
    setFuelCategoryId(fuelType.fuel_category_id);
    setFuelCode(fuelType.fuel_code ?? "");
    setBadgeColor(fuelType.badge_color ?? "");
    setDisplayOrder(String(fuelType.display_order ?? 0));
    setIsPremium(fuelType.is_premium ?? false);
    setIsActive(fuelType.is_active ?? true);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !fuelCategoryId) {
      toast.error("Name and category are required.");
      return;
    }
    saveMutation.mutate();
  }

  return (
    <main className="p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Fuel Types</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage available fuel grades and categories.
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
            Add fuel type
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border bg-background p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">
                {editing ? "Edit fuel type" : "New fuel type"}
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
                  placeholder="XP95 Petrol"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  required
                />
              </Field>
              <Field label="Slug *">
                <input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="xp95-petrol"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  required
                />
              </Field>
              <Field label="Category *">
                <select
                  value={fuelCategoryId}
                  onChange={(e) => setFuelCategoryId(e.target.value)}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Fuel code">
                <input
                  value={fuelCode}
                  onChange={(e) => setFuelCode(e.target.value)}
                  placeholder="E20"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </Field>
              <Field label="Badge color">
                <input
                  value={badgeColor}
                  onChange={(e) => setBadgeColor(e.target.value)}
                  placeholder="#16A34A"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </Field>
              <Field label="Display order">
                <input
                  type="number"
                  value={displayOrder}
                  onChange={(e) => setDisplayOrder(e.target.value)}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </Field>
            </div>

            <div className="flex flex-wrap gap-6 text-sm">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isPremium}
                  onChange={(e) => setIsPremium(e.target.checked)}
                />
                Premium fuel
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active
              </label>
            </div>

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
                    : "Create fuel type"}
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
            placeholder="Search fuel types..."
            className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm"
          />
        </div>

        {isLoading ? (
          <div className="rounded-xl border bg-background p-8 text-center text-sm text-muted-foreground">
            Loading fuel types...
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
                    <th className="px-5 py-3 text-left font-medium">Category</th>
                    <th className="px-5 py-3 text-left font-medium">Order</th>
                    <th className="px-5 py-3 text-left font-medium">Type</th>
                    <th className="px-5 py-3 text-left font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((fuel) => (
                    <tr
                      key={fuel.id}
                      className="border-b last:border-0 hover:bg-muted/30"
                    >
                      <td className="px-5 py-3 font-medium">
                        <div className="flex items-center gap-2">
                          {fuel.badge_color && (
                            <span
                              className="h-3 w-3 rounded-full border"
                              style={{ backgroundColor: fuel.badge_color }}
                            />
                          )}
                          {fuel.name}
                        </div>
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {categoryMap.get(fuel.fuel_category_id) ?? "—"}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {fuel.display_order ?? 0}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {fuel.is_premium ? "Premium" : "Standard"}
                      </td>
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            toggleMutation.mutate({
                              id: fuel.id,
                              next: !(fuel.is_active ?? true),
                            })
                          }
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            fuel.is_active
                              ? "bg-green-100 text-green-700"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {fuel.is_active ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(fuel)}
                            className="rounded p-1.5 hover:bg-muted"
                            aria-label={`Edit ${fuel.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Delete "${fuel.name}"?`)) {
                                deleteMutation.mutate(fuel.id);
                              }
                            }}
                            className="rounded p-1.5 text-destructive hover:bg-destructive/10"
                            aria-label={`Delete ${fuel.name}`}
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
                        colSpan={6}
                        className="px-5 py-10 text-center text-muted-foreground"
                      >
                        No fuel types found.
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
