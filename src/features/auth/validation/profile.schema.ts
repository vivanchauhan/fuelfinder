import { z } from "zod";

export const profileSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, "Display name must be at least 2 characters")
    .max(50, "Display name is too long"),

  bio: z.string().max(300, "Bio must be under 300 characters").optional(),
});

export type ProfileFormValues = z.infer<typeof profileSchema>;
