export type ServiceType =
  | "residential"
  | "deep"
  | "move"
  | "commercial"
  | "post_construction";

export type Frequency = "one_time" | "weekly" | "biweekly" | "monthly";

export type AddOn =
  | "inside_fridge"
  | "inside_oven"
  | "interior_windows"
  | "garage"
  | "laundry"
  | "carpet_shampoo";

export interface ServiceDefinition {
  id: ServiceType;
  name: string;
  tagline: string;
  description: string;
  /** Minimum charge in cents. */
  baseCents: number;
  /** Charge per square foot in cents. */
  perSquareFootCents: number;
}

export const SERVICES: ServiceDefinition[] = [
  {
    id: "residential",
    name: "House Cleaning",
    tagline: "Regular upkeep that keeps home feeling new",
    description:
      "Dusting, vacuuming, mopping, kitchen and bathroom sanitizing for every room in the house.",
    baseCents: 12000,
    perSquareFootCents: 6,
  },
  {
    id: "deep",
    name: "Deep Cleaning",
    tagline: "Top to bottom, baseboards included",
    description:
      "Everything in a standard clean plus baseboards, vents, door frames, appliance exteriors and detailed scrubbing.",
    baseCents: 20000,
    perSquareFootCents: 11,
  },
  {
    id: "move",
    name: "Move In / Move Out",
    tagline: "Leave it spotless for the next chapter",
    description:
      "Empty-home cleaning including inside cabinets, closets, appliances and interior windows.",
    baseCents: 24000,
    perSquareFootCents: 13,
  },
  {
    id: "commercial",
    name: "Business & Office",
    tagline: "After-hours cleaning for your storefront or office",
    description:
      "Break rooms, restrooms, workstations, entryways and trash removal on a schedule that fits your business.",
    baseCents: 18000,
    perSquareFootCents: 8,
  },
  {
    id: "post_construction",
    name: "Post Construction",
    tagline: "Drywall dust does not stand a chance",
    description:
      "Heavy-duty debris and dust removal, wipe down of every surface, window and fixture after a build or remodel.",
    baseCents: 35000,
    perSquareFootCents: 18,
  },
];

export const FREQUENCIES: { id: Frequency; name: string; discount: number }[] = [
  { id: "one_time", name: "One time", discount: 0 },
  { id: "weekly", name: "Weekly", discount: 0.15 },
  { id: "biweekly", name: "Every 2 weeks", discount: 0.1 },
  { id: "monthly", name: "Monthly", discount: 0.05 },
];

export const ADD_ONS: { id: AddOn; name: string; priceCents: number }[] = [
  { id: "inside_fridge", name: "Inside the fridge", priceCents: 3500 },
  { id: "inside_oven", name: "Inside the oven", priceCents: 3500 },
  { id: "interior_windows", name: "Interior windows", priceCents: 5000 },
  { id: "garage", name: "Garage sweep out", priceCents: 4500 },
  { id: "laundry", name: "Laundry (wash, dry, fold)", priceCents: 3000 },
  { id: "carpet_shampoo", name: "Carpet shampoo", priceCents: 7500 },
];

export function getService(id: string): ServiceDefinition | undefined {
  return SERVICES.find((service) => service.id === id);
}

export function getFrequency(id: string) {
  return FREQUENCIES.find((frequency) => frequency.id === id);
}

export function getAddOn(id: string) {
  return ADD_ONS.find((addOn) => addOn.id === id);
}
