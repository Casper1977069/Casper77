import { NextResponse } from "next/server";

import { toBookingRecord } from "@/lib/bookings";
import { prisma } from "@/lib/prisma";
import { formatCents } from "@/lib/pricing";
import { getService } from "@/lib/services";
import { getSiteUrl, getStripe, isStripeConfigured } from "@/lib/stripe";
import { bookingRequestSchema, toFieldErrors } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = bookingRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { errors: toFieldErrors(parsed.error) },
      { status: 400 },
    );
  }

  const record = toBookingRecord(parsed.data);
  const booking = await prisma.booking.create({ data: record });

  if (!isStripeConfigured()) {
    return NextResponse.json(
      {
        bookingId: booking.id,
        quotedCents: booking.quotedCents,
        checkoutUrl: null,
        message:
          "Booking received. Online payment is not configured yet, so Kwik n Klean will contact you to arrange payment.",
      },
      { status: 201 },
    );
  }

  const service = getService(booking.serviceType);
  const stripe = getStripe();
  const siteUrl = getSiteUrl();

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: booking.customerEmail,
    client_reference_id: booking.id,
    metadata: { bookingId: booking.id },
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: booking.quotedCents,
          product_data: {
            name: `Kwik n Klean — ${service?.name ?? booking.serviceType}`,
            description: `${formatCents(booking.quotedCents)} for ${booking.squareFeet} sq ft on ${booking.scheduledFor.toDateString()}`,
          },
        },
      },
    ],
    success_url: `${siteUrl}/booking/${booking.id}?paid=1`,
    cancel_url: `${siteUrl}/booking/${booking.id}?canceled=1`,
  });

  await prisma.booking.update({
    where: { id: booking.id },
    data: { stripeSessionId: session.id },
  });

  return NextResponse.json(
    {
      bookingId: booking.id,
      quotedCents: booking.quotedCents,
      checkoutUrl: session.url,
    },
    { status: 201 },
  );
}
