import { RiskLevel } from "@prisma/client";
import { NextResponse } from "next/server";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

const schema = z.object({
  transactionId: z.string(),
  score: z.number().int().min(0).max(100),
  level: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]),
  decision: z.enum(["approve", "review", "block"]),
  reasons: z.array(z.string()).default([]),
});

export async function POST(request: Request) {
  const payload = schema.parse(await request.json());

  const transaction = await prisma.escrowTransaction.findUnique({
    where: { id: payload.transactionId },
  });

  if (!transaction) {
    return NextResponse.json({ error: "Transaction not found." }, { status: 404 });
  }

  await prisma.escrowTransaction.update({
    where: { id: transaction.id },
    data: {
      riskScore: payload.score,
      riskLevel: payload.level as RiskLevel,
      fraudDecision: payload.decision,
      riskReasons: payload.reasons,
    },
  });

  await prisma.fraudCheck.upsert({
    where: { transactionId: transaction.id },
    update: {
      score: payload.score,
      level: payload.level as RiskLevel,
      decision: payload.decision,
      signals: { reasons: payload.reasons },
    },
    create: {
      transactionId: transaction.id,
      provider: "webhook",
      score: payload.score,
      level: payload.level as RiskLevel,
      decision: payload.decision,
      signals: { reasons: payload.reasons },
    },
  });

  await prisma.auditEvent.create({
    data: {
      transactionId: transaction.id,
      action: "webhook.fraud.updated",
      details: payload,
    },
  });

  return NextResponse.json({ ok: true });
}
