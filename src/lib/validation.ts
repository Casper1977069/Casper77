import { z } from "zod";

import { ADD_ONS, FREQUENCIES, SERVICES } from "./services";
import { MAX_SQUARE_FEET, MIN_SQUARE_FEET } from "./pricing";

const serviceIds = SERVICES.map((service) => service.id) as [string, ...string[]];
const frequencyIds = FREQUENCIES.map((frequency) => frequency.id) as [
  string,
  ...string[],
];
const addOnIds = ADD_ONS.map((addOn) => addOn.id) as [string, ...string[]];

export const quoteRequestSchema = z.object({
  serviceType: z.enum(serviceIds),
  frequency: z.enum(frequencyIds),
  squareFeet: z.coerce.number().int().min(MIN_SQUARE_FEET).max(MAX_SQUARE_FEET),
  bedrooms: z.coerce.number().int().min(0).max(20),
  bathrooms: z.coerce.number().int().min(0).max(20),
  addOns: z.array(z.enum(addOnIds)).default([]),
});

export const bookingRequestSchema = quoteRequestSchema.extend({
  scheduledFor: z
    .string()
    .min(1, "Pick a date")
    .refine((value) => !Number.isNaN(Date.parse(value)), "Invalid date"),
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.string().trim().email(),
  customerPhone: z
    .string()
    .trim()
    .regex(/^[0-9()+\-.\s]{7,20}$/, "Enter a valid phone number"),
  addressLine1: z.string().trim().min(3).max(160),
  addressLine2: z.string().trim().max(160).optional().or(z.literal("")),
  city: z.string().trim().min(2).max(80),
  state: z.string().trim().length(2, "Use the 2-letter state code"),
  postalCode: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Enter a valid ZIP code"),
  notes: z.string().trim().max(1000).optional().or(z.literal("")),
});

export const reviewRequestSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  rating: z.coerce.number().int().min(1).max(5),
  serviceType: z.enum(serviceIds).optional(),
  comment: z.string().trim().min(10, "Tell us a little more").max(1500),
  bookingId: z.string().trim().min(1).optional(),
});

export type QuoteRequest = z.infer<typeof quoteRequestSchema>;
export type BookingRequest = z.infer<typeof bookingRequestSchema>;
export type ReviewRequest = z.infer<typeof reviewRequestSchema>;

export interface FieldError {
  field: string;
  message: string;
}

/** Flattens a Zod error into a stable shape the API and forms both understand. */
export function toFieldErrors(error: z.ZodError): FieldError[] {
  return error.issues.map((issue) => ({
    field: issue.path.join(".") || "form",
    message: issue.message,
  }));
}
