"use client";
//step1
import { useFormContext } from "react-hook-form";

import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { useActiveCompanies } from "@/features/companies/hooks";

export function BasicInfoStep() {
  const form = useFormContext();

  const { data: companies = [], isLoading } = useActiveCompanies();

  return (
    <div className="space-y-6">
      {/* Company */}

      <FormField
        control={form.control}
        name="companyId"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Company</FormLabel>

            <Select value={field.value} onValueChange={field.onChange}>
              <FormControl>
                <SelectTrigger>
                  <SelectValue>
                    {companies.find((company) => company.id === field.value)
                      ?.name ?? "Select company"}
                  </SelectValue>
                </SelectTrigger>
              </FormControl>

              <SelectContent>
                {isLoading ? (
                  <SelectItem value="loading" disabled>
                    Loading companies...
                  </SelectItem>
                ) : (
                  companies.map((company) => (
                    <SelectItem key={company.id} value={company.id}>
                      {company.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>

            <FormDescription>
              Select the company operating this fuel station.
            </FormDescription>

            <FormMessage />
          </FormItem>
        )}
      />

      {/* Pump Name */}

      <FormField
        control={form.control}
        name="name"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Pump Name</FormLabel>

            <FormControl>
              <Input placeholder="Indian Oil Sector 62" {...field} />
            </FormControl>

            <FormMessage />
          </FormItem>
        )}
      />

      {/* Phone */}

      <FormField
        control={form.control}
        name="phone"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Pump Contact Number</FormLabel>

            <FormControl>
              <Input placeholder="+91 98XXXXXXXX" {...field} />
            </FormControl>

            <FormMessage />
          </FormItem>
        )}
      />

      {/* mapsUrl */}

      <FormField
        control={form.control}
        name="mapsUrl"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Google Maps Location</FormLabel>

            <FormControl>
              <Input placeholder="https://maps.google.com/..." {...field} />
            </FormControl>
            <FormDescription>
              Add the Google Maps link for this fuel station so users can
              navigate directly to it.
            </FormDescription>

            <FormMessage />
          </FormItem>
        )}
      />

      {/* Description */}

      <FormField
        control={form.control}
        name="description"
        render={({ field }) => (
          <FormItem>
            <FormLabel>Description</FormLabel>

            <FormControl>
              <Textarea
                rows={5}
                placeholder="Anything users should know..."
                {...field}
              />
            </FormControl>

            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
}
