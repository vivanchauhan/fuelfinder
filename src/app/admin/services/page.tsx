"use client";

import { FormEvent, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { ServiceService } from "@/services";
import type { Database } from "@/lib/supabase/database";

type Service = Database["public"]["Tables"]["services"]["Row"];

function toSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function AdminServicesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [category, setCategory] = useState("");
  const [icon, setIcon] = useState("");
  const [displayOrder, setDisplayOrder] = useState("0");
  const [isActive, setIsActive] = useState(true);

  const { data: services = [], isLoading, error } = useQuery({
    queryKey: ["admin", "services"],
    queryFn: ServiceService.getAllForAdmin,
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return services;
    return services.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.slug.toLowerCase().includes(q) ||
        s.category?.toLowerCase().includes(q),
    );
  }, [services, search]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        name: name.trim(),
        slug: slug.trim() || toSlug(name),
        category: category.trim() || null,
        icon: icon.trim() || null,
        display_order: Number(displayOrder) || 0,
        is_active: isActive,
      };

      if (editing) {
        return ServiceService.update(editing.id, payload);
      }
      return ServiceService.create(payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "services"] });
      toast.success(editing ? "Service updated." : "Service created.");
      resetForm();
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Failed to save service.",
      ),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, next }: { id: string; next: boolean }) =>
      ServiceService.update(id, { is_active: next }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "services"] });
      toast.success("Service status updated.");
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Failed to update status."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => ServiceService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "services"] });
      toast.success("Service deleted.");
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Failed to delete service.",
      ),
  });

  function resetForm() {
    setEditing(null);
    setShowForm(false);
    setName("");
    setSlug("");
    setCategory("");
    setIcon("");
    setDisplayOrder("0");
    setIsActive(true);
  }

  function startEdit(service: Service) {
    setEditing(service);
    setShowForm(true);
    setName(service.name);
    setSlug(service.slug);
    setCategory(service.category ?? "");
    setIcon(service.icon ?? "");
    setDisplayOrder(String(service.display_order ?? 0));
    setIsActive(service.is_active ?? true);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) {
      toast.error("Service name is required.");
      return;
    }
    saveMutation.mutate();
  }

  return (
    <main className="p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Services</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage station amenities and services.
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
            Add service
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border bg-background p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">
                {editing ? "Edit service" : "New service"}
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
                  placeholder="Air Pump"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  required
                />
              </Field>
              <Field label="Slug *">
                <input
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="air-pump"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  required
                />
              </Field>
              <Field label="Category">
                <input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="Vehicle Care"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                />
              </Field>
              <Field label="Icon name">
                <input
                  value={icon}
                  onChange={(e) => setIcon(e.target.value)}
                  placeholder="wind"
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
                    : "Create service"}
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
            placeholder="Search services..."
            className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm"
          />
        </div>

        {isLoading ? (
          <div className="rounded-xl border bg-background p-8 text-center text-sm text-muted-foreground">
            Loading services...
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
                    <th className="px-5 py-3 text-left font-medium">Status</th>
                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((service) => (
                    <tr
                      key={service.id}
                      className="border-b last:border-0 hover:bg-muted/30"
                    >
                      <td className="px-5 py-3 font-medium">{service.name}</td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {service.category || "—"}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {service.display_order ?? 0}
                      </td>
                      <td className="px-5 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            toggleMutation.mutate({
                              id: service.id,
                              next: !(service.is_active ?? true),
                            })
                          }
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            service.is_active
                              ? "bg-green-100 text-green-700"
                              : "bg-muted text-muted-foreground"
                          }`}
                        >
                          {service.is_active ? "Active" : "Inactive"}
                        </button>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(service)}
                            className="rounded p-1.5 hover:bg-muted"
                            aria-label={`Edit ${service.name}`}
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm(`Delete "${service.name}"?`)) {
                                deleteMutation.mutate(service.id);
                              }
                            }}
                            className="rounded p-1.5 text-destructive hover:bg-destructive/10"
                            aria-label={`Delete ${service.name}`}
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
                        No services found.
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
