import { NextResponse } from "next/server";

import { QuoteError, calculateQuote } from "@/lib/pricing";
import { quoteRequestSchema, toFieldErrors } from "@/lib/validation";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = quoteRequestSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { errors: toFieldErrors(parsed.error) },
      { status: 400 },
    );
  }

  try {
    return NextResponse.json({ quote: calculateQuote(parsed.data) });
  } catch (error) {
    if (error instanceof QuoteError) {
      return NextResponse.json({ errors: [{ field: "form", message: error.message }] }, { status: 400 });
    }
    throw error;
  }
}
