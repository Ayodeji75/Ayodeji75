import { KycStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const schema = z.object({
  userId: z.string().optional(),
  email: z.string().email().optional(),
  reference: z.string().optional(),
  status: z.enum(["NOT_STARTED", "PENDING", "VERIFIED", "REJECTED"]),
});

export async function POST(request: Request) {
  const payload = schema.parse(await request.json());
  const orConditions: Array<{ id?: string; email?: string; kycProviderRef?: string }> = [];

  if (payload.userId) {
    orConditions.push({ id: payload.userId });
  }

  if (payload.email) {
    orConditions.push({ email: payload.email.toLowerCase() });
  }

  if (payload.reference) {
    orConditions.push({ kycProviderRef: payload.reference });
  }

  if (orConditions.length === 0) {
    return NextResponse.json(
      { error: "Provide a user identifier, email, or reference." },
      { status: 400 },
    );
  }

  const user = await prisma.user.findFirst({
    where: {
      OR: orConditions,
    },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      kycStatus: payload.status as KycStatus,
      kycProviderRef: payload.reference ?? user.kycProviderRef,
    },
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "webhook.kyc.updated",
      details: payload,
    },
  });

  return NextResponse.json({ ok: true });
}
