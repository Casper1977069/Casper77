import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { summarizeReviews } from "@/lib/reviews";
import { reviewRequestSchema, toFieldErrors } from "@/lib/validation";

export async function GET() {
  const reviews = await prisma.review.findMany({
    where: { published: true },
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  return NextResponse.json({ reviews, summary: summarizeReviews(reviews) });
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = reviewRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { errors: toFieldErrors(parsed.error) },
      { status: 400 },
    );
  }

  const { bookingId, ...rest } = parsed.data;

  if (bookingId) {
    const booking = await prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) {
      return NextResponse.json(
        { errors: [{ field: "bookingId", message: "We could not find that booking" }] },
        { status: 404 },
      );
    }
  }

  const review = await prisma.review.create({
    data: { ...rest, bookingId: bookingId ?? null },
  });

  return NextResponse.json({ review }, { status: 201 });
}
