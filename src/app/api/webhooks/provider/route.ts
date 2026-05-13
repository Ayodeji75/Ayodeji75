import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);

  return NextResponse.json({
    received: true,
    message:
      "Webhook endpoint is live. Wire your treasury, KYC, sanctions, or notification provider to this route and map their events into deal status transitions.",
    payload,
  });
}
