import { calculateQuote } from "./pricing";
import type { BookingRequest } from "./validation";

export interface BookingRecordInput {
  serviceType: string;
  frequency: string;
  squareFeet: number;
  bedrooms: number;
  bathrooms: number;
  addOns: string;
  scheduledFor: Date;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  state: string;
  postalCode: string;
  notes: string | null;
  quotedCents: number;
}

/** Turns a validated booking request into the row we persist. */
export function toBookingRecord(request: BookingRequest): BookingRecordInput {
  const quote = calculateQuote(request);

  return {
    serviceType: request.serviceType,
    frequency: request.frequency,
    squareFeet: request.squareFeet,
    bedrooms: request.bedrooms,
    bathrooms: request.bathrooms,
    addOns: serializeAddOns(request.addOns),
    scheduledFor: new Date(request.scheduledFor),
    customerName: request.customerName,
    customerEmail: request.customerEmail.toLowerCase(),
    customerPhone: request.customerPhone,
    addressLine1: request.addressLine1,
    addressLine2: request.addressLine2 ? request.addressLine2 : null,
    city: request.city,
    state: request.state.toUpperCase(),
    postalCode: request.postalCode,
    notes: request.notes ? request.notes : null,
    quotedCents: quote.totalCents,
  };
}

export function serializeAddOns(addOns: string[]): string {
  return addOns.join(",");
}

export function parseAddOns(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean);
}

export function formatServiceAddress(booking: {
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state: string;
  postalCode: string;
}): string {
  const street = [booking.addressLine1, booking.addressLine2]
    .filter(Boolean)
    .join(", ");
  return `${street}, ${booking.city}, ${booking.state} ${booking.postalCode}`;
}
