"use client";

import { useMemo, useState } from "react";

import { calculateQuote, formatCents } from "@/lib/pricing";
import { ADD_ONS, FREQUENCIES, SERVICES } from "@/lib/services";
import type { FieldError } from "@/lib/validation";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none";

function tomorrow(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function BookingForm({ initialService }: { initialService?: string }) {
  const [serviceType, setServiceType] = useState(
    SERVICES.find((service) => service.id === initialService)?.id ?? SERVICES[0].id,
  );
  const [frequency, setFrequency] = useState(FREQUENCIES[0].id);
  const [squareFeet, setSquareFeet] = useState(1500);
  const [bedrooms, setBedrooms] = useState(3);
  const [bathrooms, setBathrooms] = useState(2);
  const [addOns, setAddOns] = useState<string[]>([]);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const quote = useMemo(() => {
    try {
      return calculateQuote({ serviceType, frequency, squareFeet, bedrooms, bathrooms, addOns });
    } catch {
      return null;
    }
  }, [serviceType, frequency, squareFeet, bedrooms, bathrooms, addOns]);

  function toggleAddOn(id: string) {
    setAddOns((current) =>
      current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id],
    );
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrors([]);

    const form = new FormData(event.currentTarget);
    const payload = {
      serviceType,
      frequency,
      squareFeet,
      bedrooms,
      bathrooms,
      addOns,
      scheduledFor: String(form.get("scheduledFor") ?? ""),
      customerName: String(form.get("customerName") ?? ""),
      customerEmail: String(form.get("customerEmail") ?? ""),
      customerPhone: String(form.get("customerPhone") ?? ""),
      addressLine1: String(form.get("addressLine1") ?? ""),
      addressLine2: String(form.get("addressLine2") ?? ""),
      city: String(form.get("city") ?? ""),
      state: String(form.get("state") ?? ""),
      postalCode: String(form.get("postalCode") ?? ""),
      notes: String(form.get("notes") ?? ""),
    };

    try {
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        setErrors(data.errors ?? [{ field: "form", message: "Something went wrong" }]);
        return;
      }

      window.location.href = data.checkoutUrl ?? `/booking/${data.bookingId}`;
    } catch {
      setErrors([{ field: "form", message: "Network error — please try again" }]);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-[2fr,1fr]">
      <div className="space-y-8">
        <fieldset className="space-y-4">
          <legend className="text-lg font-semibold">1. Pick your clean</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {SERVICES.map((service) => (
              <label
                key={service.id}
                className={`cursor-pointer rounded-xl border p-3 text-sm ${
                  serviceType === service.id
                    ? "border-teal-600 bg-teal-50"
                    : "border-slate-300"
                }`}
              >
                <input
                  type="radio"
                  name="serviceType"
                  value={service.id}
                  checked={serviceType === service.id}
                  onChange={() => setServiceType(service.id)}
                  className="mr-2"
                />
                <span className="font-semibold">{service.name}</span>
                <span className="block pl-6 text-slate-500">{service.tagline}</span>
              </label>
            ))}
          </div>

          <label className="block text-sm">
            How often?
            <select
              name="frequency"
              value={frequency}
              onChange={(event) => setFrequency(event.target.value as typeof frequency)}
              className={inputClass}
            >
              {FREQUENCIES.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.name}
                  {option.discount > 0 ? ` — save ${Math.round(option.discount * 100)}%` : ""}
                </option>
              ))}
            </select>
          </label>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="block text-sm">
              Square feet
              <input
                type="number"
                name="squareFeet"
                min={200}
                max={20000}
                value={squareFeet}
                onChange={(event) => setSquareFeet(Number(event.target.value))}
                className={inputClass}
              />
            </label>
            <label className="block text-sm">
              Bedrooms
              <input
                type="number"
                name="bedrooms"
                min={0}
                max={20}
                value={bedrooms}
                onChange={(event) => setBedrooms(Number(event.target.value))}
                className={inputClass}
              />
            </label>
            <label className="block text-sm">
              Bathrooms
              <input
                type="number"
                name="bathrooms"
                min={0}
                max={20}
                value={bathrooms}
                onChange={(event) => setBathrooms(Number(event.target.value))}
                className={inputClass}
              />
            </label>
          </div>

          <div>
            <p className="text-sm font-medium">Extras</p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {ADD_ONS.map((addOn) => (
                <label key={addOn.id} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={addOns.includes(addOn.id)}
                    onChange={() => toggleAddOn(addOn.id)}
                  />
                  {addOn.name} (+{formatCents(addOn.priceCents)})
                </label>
              ))}
            </div>
          </div>
        </fieldset>

        <fieldset className="space-y-4">
          <legend className="text-lg font-semibold">2. Where and when</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              Service date
              <input type="date" name="scheduledFor" defaultValue={tomorrow()} className={inputClass} />
            </label>
            <label className="block text-sm">
              Your name
              <input name="customerName" autoComplete="name" className={inputClass} />
            </label>
            <label className="block text-sm">
              Email
              <input name="customerEmail" type="email" autoComplete="email" className={inputClass} />
            </label>
            <label className="block text-sm">
              Phone
              <input name="customerPhone" autoComplete="tel" className={inputClass} />
            </label>
            <label className="block text-sm sm:col-span-2">
              Street address
              <input name="addressLine1" autoComplete="address-line1" className={inputClass} />
            </label>
            <label className="block text-sm sm:col-span-2">
              Apt / suite (optional)
              <input name="addressLine2" autoComplete="address-line2" className={inputClass} />
            </label>
            <label className="block text-sm">
              City
              <input name="city" autoComplete="address-level2" className={inputClass} />
            </label>
            <label className="block text-sm">
              State
              <input name="state" maxLength={2} placeholder="TX" className={inputClass} />
            </label>
            <label className="block text-sm">
              ZIP
              <input name="postalCode" autoComplete="postal-code" className={inputClass} />
            </label>
          </div>
          <label className="block text-sm">
            Anything we should know?
            <textarea name="notes" rows={3} className={inputClass} />
          </label>
        </fieldset>
      </div>

      <aside className="h-fit rounded-2xl border border-slate-200 bg-slate-50 p-5 lg:sticky lg:top-6">
        <h2 className="text-lg font-semibold">Your estimate</h2>
        {quote ? (
          <>
            <ul className="mt-3 space-y-1 text-sm">
              {quote.lineItems.map((item) => (
                <li key={item.label} className="flex justify-between gap-3">
                  <span className="text-slate-600">{item.label}</span>
                  <span>{formatCents(item.amountCents)}</span>
                </li>
              ))}
              {quote.discountCents > 0 && (
                <li className="flex justify-between gap-3 text-teal-700">
                  <span>Recurring discount</span>
                  <span>-{formatCents(quote.discountCents)}</span>
                </li>
              )}
            </ul>
            <p className="mt-4 flex justify-between border-t border-slate-300 pt-3 text-lg font-bold">
              <span>Total</span>
              <span data-testid="quote-total">{formatCents(quote.totalCents)}</span>
            </p>
          </>
        ) : (
          <p className="mt-3 text-sm text-slate-600">
            Enter a square footage between 200 and 20,000 to see your price.
          </p>
        )}

        {errors.length > 0 && (
          <ul className="mt-4 space-y-1 rounded-lg bg-red-50 p-3 text-sm text-red-700">
            {errors.map((error) => (
              <li key={`${error.field}-${error.message}`}>
                {error.field === "form" ? "" : `${error.field}: `}
                {error.message}
              </li>
            ))}
          </ul>
        )}

        <button
          type="submit"
          disabled={submitting || !quote}
          className="mt-5 w-full rounded-full bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
        >
          {submitting ? "Booking…" : "Book & pay"}
        </button>
        <p className="mt-2 text-xs text-slate-500">
          You will be taken to Stripe to pay securely. Final price can change if the job is
          bigger than described.
        </p>
      </aside>
    </form>
  );
}
