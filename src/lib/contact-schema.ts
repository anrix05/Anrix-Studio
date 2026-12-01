import { z } from "zod";
import { siteContent } from "@/content/site";

export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name (at least 2 characters).")
    .max(100, "Name must be 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(200, "Email must be 200 characters or fewer."),
  projectType: z.enum(siteContent.contact.projectTypes, {
    message: "Please choose a project type.",
  }),
  budget: z
    .union([z.literal(""), z.enum(siteContent.contact.budgetRanges)])
    .optional()
    .default(""),
  message: z
    .string()
    .trim()
    .min(10, "Please share a few details (at least 10 characters).")
    .max(3000, "Message must be 3,000 characters or fewer."),
  company: z.string().max(200).optional().default(""),
});

export type ContactFormValues = z.infer<typeof contactSchema>;

