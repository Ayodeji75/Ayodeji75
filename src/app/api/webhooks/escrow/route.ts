import { EscrowStatus } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

import { assertEscrowTransition } from "@/lib/escrow";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  transactionId: z.string(),
  status: z.enum([
    "DRAFT",
    "UNDER_REVIEW",
    "PENDING_KYC",
    "READY_TO_FUND",
    "FUNDS_SECURED",
    "IN_ESCROW",
    "RELEASED",
    "DISPUTED",
    "CANCELLED",
  ]),
  reference: z.string().optional(),
});

export async function POST(request: Request) {
  const payload = schema.parse(await request.json());
  const nextStatus = payload.status as EscrowStatus;

  const transaction = await prisma.escrowTransaction.findUnique({
    where: { id: payload.transactionId },
  });

  if (!transaction) {
    return NextResponse.json({ error: "Transaction not found." }, { status: 404 });
  }

  try {
    assertEscrowTransition(transaction.status, nextStatus);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid transition." },
      { status: 400 },
    );
  }

  await prisma.escrowTransaction.update({
    where: { id: transaction.id },
    data: {
      status: nextStatus,
      escrowReference: payload.reference ?? transaction.escrowReference,
    },
  });

  await prisma.auditEvent.create({
    data: {
      transactionId: transaction.id,
      action: "webhook.escrow.updated",
      details: payload,
    },
  });

  return NextResponse.json({ ok: true });
}
