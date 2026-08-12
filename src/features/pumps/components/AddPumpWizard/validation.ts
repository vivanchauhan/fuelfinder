import { z } from "zod";

const photoSchema = z.object({
  id: z.string(),
  file: z.any(),
  preview: z.string(),
});

export const addPumpSchema = z.object({
  // Step 1
  companyId: z.string().min(1, "Please select a company"),
  name: z.string().min(2, "Pump name is required"),
  phone: z.string().optional(),
  mapsUrl: z.string().optional(),
  description: z.string().optional(),

  // Step 2
  countryId: z.string().min(1, "Select a country"),
  stateId: z.string().min(1, "Select a state"),
  cityName: z.string().trim().min(2, "City name is required"),
  address: z.string().min(5, "Address is required"),
  postalCode: z.string().optional(),

  latitude: z.number().optional(),
  longitude: z.number().optional(),

  // Step 3
  fuelIds: z.array(z.string()),

  // Step 4
  serviceIds: z.array(z.string()),

  // Step 5
  photos: z.array(photoSchema),
});

export type AddPumpFormValues = z.infer<typeof addPumpSchema>;
