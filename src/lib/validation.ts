import { z } from "zod";

export const auditInputSchema = z.object({
  businessDescription: z
    .string()
    .min(20, "Tell us a bit more — at least 20 characters for a useful audit")
    .max(2000, "Please keep your description under 2,000 characters"),
  websiteUrl: z
    .string()
    .transform((v) => v.trim())
    .pipe(
      z.union([
        z.literal(""),
        z.string().url("That doesn't look like a valid URL"),
      ]),
    )
    .optional(),
  businessType: z.string().optional(),
});

export type ValidatedAuditInput = z.infer<typeof auditInputSchema>;
