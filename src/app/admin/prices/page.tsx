"use client";

import { FormEvent, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  CompanyService,
  CountriesService,
  FuelPriceService,
  FuelTypeService,
  StatesService,
} from "@/services";
import type { Database } from "@/lib/supabase/database";

type FuelPrice = Database["public"]["Tables"]["fuel_prices"]["Row"];

export default function AdminPricesPage() {
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<FuelPrice | null>(null);

  const [countryId, setCountryId] = useState("");
  const [stateId, setStateId] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [fuelTypeId, setFuelTypeId] = useState("");
  const [price, setPrice] = useState("");

  const { data: prices = [], isLoading, error } = useQuery({
    queryKey: ["admin", "prices"],
    queryFn: FuelPriceService.getAllForAdmin,
  });

  const { data: companies = [] } = useQuery({
    queryKey: ["admin", "companies"],
    queryFn: CompanyService.getAll,
  });
  const { data: fuelTypes = [] } = useQuery({
    queryKey: ["admin", "fuel-types"],
    queryFn: FuelTypeService.getAllForAdmin,
  });
  const { data: countries = [] } = useQuery({
    queryKey: ["admin", "countries"],
    queryFn: CountriesService.getCountries,
  });
  const { data: states = [] } = useQuery({
    queryKey: ["admin", "states"],
    queryFn: StatesService.getStates,
  });

  const companyMap = useMemo(
    () => new Map(companies.map((c) => [c.id, c.name])),
    [companies],
  );
  const fuelMap = useMemo(
    () => new Map(fuelTypes.map((f) => [f.id, f.name])),
    [fuelTypes],
  );
  const stateMap = useMemo(
    () => new Map(states.map((s) => [s.id, s.name])),
    [states],
  );

  const filteredStates = useMemo(() => {
    if (!countryId) return states;
    return states.filter((s) => s.country_id === countryId);
  }, [states, countryId]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const numericPrice = Number(price);
      if (Number.isNaN(numericPrice) || numericPrice <= 0) {
        throw new Error("Enter a valid positive price.");
      }

      if (editing) {
        return FuelPriceService.updateFuelPrice(editing.id, {
          price: numericPrice,
          updated_by: user?.id ?? null,
        });
      }

      return FuelPriceService.createFuelPrice({
        country_id: countryId,
        state_id: stateId,
        company_id: companyId,
        fuel_type_id: fuelTypeId,
        price: numericPrice,
        updated_by: user?.id ?? null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "prices"] });
      toast.success(editing ? "Price updated." : "Price added.");
      resetForm();
    },
    onError: (err) =>
      toast.error(err instanceof Error ? err.message : "Failed to save price."),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => FuelPriceService.deleteFuelPrice(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "prices"] });
      toast.success("Price entry deleted.");
    },
    onError: (err) =>
      toast.error(
        err instanceof Error ? err.message : "Failed to delete price.",
      ),
  });

  function resetForm() {
    setEditing(null);
    setShowForm(false);
    setCountryId(countries[0]?.id ?? "");
    setStateId("");
    setCompanyId(companies[0]?.id ?? "");
    setFuelTypeId(fuelTypes[0]?.id ?? "");
    setPrice("");
  }

  function startEdit(item: FuelPrice) {
    setEditing(item);
    setShowForm(true);
    setCountryId(item.country_id);
    setStateId(item.state_id);
    setCompanyId(item.company_id);
    setFuelTypeId(item.fuel_type_id);
    setPrice(String(item.price));
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!editing && (!countryId || !stateId || !companyId || !fuelTypeId)) {
      toast.error("Country, state, company, and fuel type are required.");
      return;
    }
    saveMutation.mutate();
  }

  return (
    <main className="p-6">
      <div className="mx-auto max-w-7xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold">Fuel Prices</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Manage reference fuel prices by company and state.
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
            Add price
          </button>
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="rounded-xl border bg-background p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">
                {editing ? "Edit price" : "New fuel price"}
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

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Field label="Country *">
                <select
                  value={countryId}
                  onChange={(e) => {
                    setCountryId(e.target.value);
                    setStateId("");
                  }}
                  disabled={Boolean(editing)}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm disabled:opacity-60"
                  required
                >
                  <option value="">Select country</option>
                  {countries.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="State *">
                <select
                  value={stateId}
                  onChange={(e) => setStateId(e.target.value)}
                  disabled={Boolean(editing)}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm disabled:opacity-60"
                  required
                >
                  <option value="">Select state</option>
                  {filteredStates.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Company *">
                <select
                  value={companyId}
                  onChange={(e) => setCompanyId(e.target.value)}
                  disabled={Boolean(editing)}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm disabled:opacity-60"
                  required
                >
                  <option value="">Select company</option>
                  {companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Fuel type *">
                <select
                  value={fuelTypeId}
                  onChange={(e) => setFuelTypeId(e.target.value)}
                  disabled={Boolean(editing)}
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm disabled:opacity-60"
                  required
                >
                  <option value="">Select fuel type</option>
                  {fuelTypes.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Price *">
                <input
                  type="number"
                  step="0.01"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="96.72"
                  className="h-10 w-full rounded-md border bg-background px-3 text-sm"
                  required
                />
              </Field>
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
                    ? "Save price"
                    : "Add price"}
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

        {isLoading ? (
          <div className="rounded-xl border bg-background p-8 text-center text-sm text-muted-foreground">
            Loading prices...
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
                    <th className="px-5 py-3 text-left font-medium">Company</th>
                    <th className="px-5 py-3 text-left font-medium">Fuel</th>
                    <th className="px-5 py-3 text-left font-medium">State</th>
                    <th className="px-5 py-3 text-left font-medium">Price</th>
                    <th className="px-5 py-3 text-left font-medium">
                      Effective from
                    </th>
                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {prices.map((item) => (
                    <tr
                      key={item.id}
                      className="border-b last:border-0 hover:bg-muted/30"
                    >
                      <td className="px-5 py-3 font-medium">
                        {companyMap.get(item.company_id) ?? "—"}
                      </td>
                      <td className="px-5 py-3">
                        {fuelMap.get(item.fuel_type_id) ?? "—"}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {stateMap.get(item.state_id) ?? "—"}
                      </td>
                      <td className="px-5 py-3 font-semibold">
                        {Number(item.price).toFixed(2)}
                      </td>
                      <td className="px-5 py-3 text-muted-foreground">
                        {item.effective_from
                          ? new Date(item.effective_from).toLocaleDateString()
                          : "—"}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(item)}
                            className="rounded p-1.5 hover:bg-muted"
                            aria-label="Edit price"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              if (window.confirm("Delete this price entry?")) {
                                deleteMutation.mutate(item.id);
                              }
                            }}
                            className="rounded p-1.5 text-destructive hover:bg-destructive/10"
                            aria-label="Delete price"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {prices.length === 0 && (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-5 py-10 text-center text-muted-foreground"
                      >
                        No fuel prices recorded yet.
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
