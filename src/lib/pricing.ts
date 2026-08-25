import {
  ADD_ONS,
  type AddOn,
  type Frequency,
  type ServiceType,
  getAddOn,
  getFrequency,
  getService,
} from "./services";

export const BEDROOM_CENTS = 1500;
export const BATHROOM_CENTS = 2500;
export const MIN_SQUARE_FEET = 200;
export const MAX_SQUARE_FEET = 20000;

export interface QuoteInput {
  serviceType: ServiceType | string;
  frequency: Frequency | string;
  squareFeet: number;
  bedrooms: number;
  bathrooms: number;
  addOns: (AddOn | string)[];
}

export interface QuoteLineItem {
  label: string;
  amountCents: number;
}

export interface Quote {
  lineItems: QuoteLineItem[];
  subtotalCents: number;
  discountCents: number;
  totalCents: number;
}

export class QuoteError extends Error {}

/**
 * Builds an itemized estimate for a cleaning job. Amounts are whole cents so
 * they can be handed straight to Stripe.
 */
export function calculateQuote(input: QuoteInput): Quote {
  const service = getService(input.serviceType);
  if (!service) {
    throw new QuoteError(`Unknown service type: ${input.serviceType}`);
  }

  const frequency = getFrequency(input.frequency);
  if (!frequency) {
    throw new QuoteError(`Unknown frequency: ${input.frequency}`);
  }

  if (!Number.isFinite(input.squareFeet) || !Number.isInteger(input.squareFeet)) {
    throw new QuoteError("Square feet must be a whole number");
  }
  if (input.squareFeet < MIN_SQUARE_FEET || input.squareFeet > MAX_SQUARE_FEET) {
    throw new QuoteError(
      `Square feet must be between ${MIN_SQUARE_FEET} and ${MAX_SQUARE_FEET}`,
    );
  }
  if (input.bedrooms < 0 || input.bathrooms < 0) {
    throw new QuoteError("Room counts cannot be negative");
  }

  const lineItems: QuoteLineItem[] = [
    { label: `${service.name} base rate`, amountCents: service.baseCents },
    {
      label: `${input.squareFeet.toLocaleString()} sq ft`,
      amountCents: input.squareFeet * service.perSquareFootCents,
    },
  ];

  if (input.bedrooms > 0) {
    lineItems.push({
      label: `${input.bedrooms} bedroom${input.bedrooms === 1 ? "" : "s"}`,
      amountCents: input.bedrooms * BEDROOM_CENTS,
    });
  }
  if (input.bathrooms > 0) {
    lineItems.push({
      label: `${input.bathrooms} bathroom${input.bathrooms === 1 ? "" : "s"}`,
      amountCents: input.bathrooms * BATHROOM_CENTS,
    });
  }

  const seen = new Set<string>();
  for (const id of input.addOns) {
    if (seen.has(id)) continue;
    seen.add(id);
    const addOn = getAddOn(id);
    if (!addOn) {
      throw new QuoteError(`Unknown add-on: ${id}`);
    }
    lineItems.push({ label: addOn.name, amountCents: addOn.priceCents });
  }

  const subtotalCents = lineItems.reduce((sum, item) => sum + item.amountCents, 0);
  const discountCents = Math.round(subtotalCents * frequency.discount);

  return {
    lineItems,
    subtotalCents,
    discountCents,
    totalCents: subtotalCents - discountCents,
  };
}

export function formatCents(amountCents: number): string {
  return (amountCents / 100).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
  });
}

export function addOnLabels(ids: string[]): string[] {
  return ids
    .map((id) => ADD_ONS.find((addOn) => addOn.id === id)?.name)
    .filter((name): name is string => Boolean(name));
}
