import Link from "next/link";
import { notFound } from "next/navigation";

import { formatServiceAddress, parseAddOns } from "@/lib/bookings";
import { prisma } from "@/lib/prisma";
import { addOnLabels, formatCents } from "@/lib/pricing";
import { getFrequency, getService } from "@/lib/services";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your booking — Kwik n Klean" };

export default async function BookingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ paid?: string; canceled?: string }>;
}) {
  const { id } = await params;
  const { paid, canceled } = await searchParams;

  const booking = await prisma.booking.findUnique({ where: { id } }).catch(() => null);
  if (!booking) notFound();

  const extras = addOnLabels(parseAddOns(booking.addOns));

  return (
    <div className="mx-auto max-w-2xl px-4 py-12">
      <h1 className="text-3xl font-bold">Thanks, {booking.customerName.split(" ")[0]}!</h1>
      <p className="mt-2 text-slate-600">
        {paid
          ? "Your payment went through and your cleaning is on the schedule."
          : canceled
            ? "Your booking is saved but payment was canceled. You can pay when we arrive or start over."
            : "Your booking request is saved. We will confirm by email."}
      </p>

      <dl className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 text-sm">
        {[
          ["Service", getService(booking.serviceType)?.name ?? booking.serviceType],
          ["How often", getFrequency(booking.frequency)?.name ?? booking.frequency],
          ["Date", booking.scheduledFor.toDateString()],
          ["Size", `${booking.squareFeet.toLocaleString()} sq ft · ${booking.bedrooms} bed · ${booking.bathrooms} bath`],
          ["Extras", extras.length > 0 ? extras.join(", ") : "None"],
          ["Address", formatServiceAddress(booking)],
          ["Total", formatCents(booking.quotedCents)],
          ["Payment", booking.paymentStatus],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 px-4 py-3">
            <dt className="font-medium text-slate-500">{label}</dt>
            <dd className="text-right font-semibold text-slate-800">{value}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-8 text-sm">
        Once we are done,{" "}
        <Link href={`/reviews?booking=${booking.id}`} className="font-semibold text-teal-700 underline">
          leave a review
        </Link>
        .
      </p>
    </div>
  );
}
