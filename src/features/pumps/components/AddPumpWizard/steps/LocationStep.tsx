"use client";
//step2
import { useFormContext, useWatch } from "react-hook-form";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { Input } from "@/components/ui/input";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useCountries } from "@/features/countries/hooks";
import { useStatesByCountry } from "@/features/states/hooks";
import { formatCityName } from "@/lib/utils/format-city-name";
import { LocationPinPicker } from "@/components/map/LocationPinPicker";

import type { AddPumpFormValues } from "../validation";

export function LocationStep() {
  const form = useFormContext<AddPumpFormValues>();

  const countryId = useWatch({
    control: form.control,
    name: "countryId",
  });

  const stateId = useWatch({
    control: form.control,
    name: "stateId",
  });

  const cityName = useWatch({
    control: form.control,
    name: "cityName",
  });

  const latitude = useWatch({
    control: form.control,
    name: "latitude",
  });

  const longitude = useWatch({
    control: form.control,
    name: "longitude",
  });

  const { data: countries = [] } = useCountries();

  const { data: states = [], isLoading: statesLoading } =
    useStatesByCountry(countryId);

  return (
    <div className="space-y-8">
      {/* Country + State */}

      <div className="grid gap-6 md:grid-cols-2">
        <FormField
          control={form.control}
          name="countryId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Country</FormLabel>

              <Select
                value={field.value}
                onValueChange={(value) => {
                  field.onChange(value);

                  form.resetField("stateId");
                  form.resetField("cityName");
                }}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue>
                      {countries.find((country) => country.id === field.value)
                        ?.name ?? "Select country"}
                    </SelectValue>
                  </SelectTrigger>
                </FormControl>

                <SelectContent>
                  {countries.map((country) => (
                    <SelectItem key={country.id} value={country.id}>
                      {country.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="stateId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>State</FormLabel>

              <Select
                value={field.value}
                disabled={!countryId || statesLoading}
                onValueChange={(value) => {
                  field.onChange(value);

                  form.resetField("cityName");
                }}
              >
                <FormControl>
                  <SelectTrigger>
                    <SelectValue>
                      {states.find((state) => state.id === field.value)?.name ??
                        (statesLoading ? "Loading states..." : "Select state")}
                    </SelectValue>
                  </SelectTrigger>
                </FormControl>

                <SelectContent>
                  {statesLoading ? (
                    <SelectItem value="loading" disabled>
                      Loading...
                    </SelectItem>
                  ) : (
                    states.map((state) => (
                      <SelectItem key={state.id} value={state.id}>
                        {state.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>

              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {/* City + Postal Code */}

      <div className="grid gap-6 md:grid-cols-2">
        <FormField
          control={form.control}
          name="cityName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>City</FormLabel>

              <FormControl>
                <Input
                  {...field}
                  placeholder="Start typing your city"
                  disabled={!stateId}
                  onBlur={(e) => {
                    field.onBlur();
                    field.onChange(formatCityName(e.target.value));
                  }}
                />
              </FormControl>

              <p className="text-xs text-muted-foreground">
                We&apos;ll automatically match an existing city or create a new
                one if needed.
              </p>

              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="postalCode"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Postal Code</FormLabel>

              <FormControl>
                <Input placeholder="201301" {...field} />
              </FormControl>

              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      {/* Address */}

      <FormField
        control={form.control}
        name="address"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Address</FormLabel>

            <FormControl>
              <Input
                placeholder="Sector 62, Noida, Uttar Pradesh"
                disabled={!cityName}
                {...field}
              />
            </FormControl>

            <FormMessage />
          </FormItem>
        )}
      />

      {/* Map Pin Picker */}

      <div className="rounded-xl border p-6">
        <LocationPinPicker
          latitude={latitude}
          longitude={longitude}
          onChange={({ latitude: lat, longitude: lng }) => {
            form.setValue("latitude", lat, { shouldDirty: true });
            form.setValue("longitude", lng, { shouldDirty: true });
          }}
        />
      </div>
    </div>
  );
}
