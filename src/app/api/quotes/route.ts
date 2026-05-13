import { NextResponse } from "next/server";

import { createQuote } from "@/lib/data";
import { quoteRequestSchema } from "@/lib/schemas";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const input = quoteRequestSchema.parse(payload);
    const quote = await createQuote(input);

    return NextResponse.json({
      id: quote.id,
      destinationAmount: quote.destinationAmount,
      fxRate: quote.fxRate,
      feeAmount: quote.feeAmount,
      expiresAt: quote.expiresAt.toISOString(),
      providerName: quote.providerName,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to create quote preview.",
      },
      { status: 400 },
    );
  }
}
