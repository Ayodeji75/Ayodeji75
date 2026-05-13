import { NextResponse } from "next/server";

import { getFxQuote } from "@/lib/integrations/rates";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const sourceCurrency = (searchParams.get("sourceCurrency") || "USD").toUpperCase();
  const targetCurrency = (searchParams.get("targetCurrency") || "NGN").toUpperCase();
  const amount = Number(searchParams.get("amount") || "0");

  if (!Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json({ error: "Invalid amount." }, { status: 400 });
  }

  const quote = await getFxQuote({
    sourceCurrency,
    targetCurrency,
    sourceAmountMinor: Math.round(amount * 100),
  });

  return NextResponse.json(quote);
}
