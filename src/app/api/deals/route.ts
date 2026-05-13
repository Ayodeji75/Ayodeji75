import { NextResponse } from "next/server";

import { createDeal, getDashboardData } from "@/lib/data";
import { dealRequestSchema } from "@/lib/schemas";

export async function GET() {
  const data = await getDashboardData();
  return NextResponse.json(data);
}

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const input = dealRequestSchema.parse(payload);
    const deal = await createDeal(input);

    return NextResponse.json({
      id: deal.id,
      tradeStatus: deal.tradeStatus,
      riskScore: deal.riskScore,
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Unable to create escrow deal.",
      },
      { status: 400 },
    );
  }
}
