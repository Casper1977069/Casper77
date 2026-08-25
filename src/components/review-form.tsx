"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { SERVICES } from "@/lib/services";
import type { FieldError } from "@/lib/validation";

const inputClass =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none";

export function ReviewForm({ bookingId }: { bookingId?: string }) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [errors, setErrors] = useState<FieldError[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setErrors([]);

    const form = new FormData(event.currentTarget);
    const serviceType = String(form.get("serviceType") ?? "");
    const payload = {
      customerName: String(form.get("customerName") ?? ""),
      comment: String(form.get("comment") ?? ""),
      rating,
      ...(serviceType ? { serviceType } : {}),
      ...(bookingId ? { bookingId } : {}),
    };

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();

      if (!response.ok) {
        setErrors(data.errors ?? [{ field: "form", message: "Something went wrong" }]);
        return;
      }

      setSubmitted(true);
      router.refresh();
    } catch {
      setErrors([{ field: "form", message: "Network error — please try again" }]);
    } finally {
      setSubmitting(false);
    }
  }

  if (submitted) {
    return (
      <p className="rounded-2xl border border-teal-200 bg-teal-50 p-5 text-sm text-teal-800">
        Thank you for the review!
      </p>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 p-5">
      <h2 className="text-lg font-semibold">Leave a review</h2>

      <div className="mt-3 flex items-center gap-1" role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={rating === value}
            aria-label={`${value} star${value === 1 ? "" : "s"}`}
            onClick={() => setRating(value)}
            className={`text-2xl ${value <= rating ? "text-amber-500" : "text-slate-300"}`}
          >
            ★
          </button>
        ))}
      </div>

      <label className="mt-3 block text-sm">
        Your name
        <input name="customerName" className={inputClass} />
      </label>
      <label className="mt-3 block text-sm">
        Service
        <select name="serviceType" className={inputClass} defaultValue="">
          <option value="">Choose one (optional)</option>
          {SERVICES.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name}
            </option>
          ))}
        </select>
      </label>
      <label className="mt-3 block text-sm">
        How did we do?
        <textarea name="comment" rows={4} className={inputClass} />
      </label>

      {errors.length > 0 && (
        <ul className="mt-3 space-y-1 rounded-lg bg-red-50 p-3 text-sm text-red-700">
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
        disabled={submitting}
        className="mt-4 w-full rounded-full bg-teal-600 px-5 py-3 font-semibold text-white hover:bg-teal-700 disabled:opacity-60"
      >
        {submitting ? "Sending…" : "Post review"}
      </button>
    </form>
  );
}
