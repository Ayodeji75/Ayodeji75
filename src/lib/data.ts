import { Prisma, type DealStatus, type ReviewStatus } from "@prisma/client";

import { prisma } from "@/lib/db";
import { createEscrowIntent, createFxQuote, notifyDealCreated } from "@/lib/providers";
import type { DealRequestInput, QuoteRequestInput } from "@/lib/schemas";
import { evaluateRisk } from "@/lib/risk";
import { scoreToSeverity } from "@/lib/utils";

export async function getDashboardData() {
  const [deals, quotes] = await Promise.all([
    prisma.escrowDeal.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: {
        events: {
          orderBy: { createdAt: "desc" },
          take: 4,
        },
      },
    }),
    prisma.quoteRequest.findMany({
      orderBy: { createdAt: "desc" },
      take: 5,
    }),
  ]);

  const metrics = {
    totalDeals: deals.length,
    activeEscrows: deals.filter((deal) =>
      ["READY_FOR_ESCROW", "FUNDED", "IN_ESCROW"].includes(deal.tradeStatus),
    ).length,
    releasedDeals: deals.filter((deal) => deal.tradeStatus === "RELEASED").length,
    manualReviews: deals.filter(
      (deal) =>
        deal.kycStatus !== "CLEARED" || deal.sanctionsStatus !== "CLEARED",
    ).length,
    volumeUsd: deals.reduce((acc, deal) => acc + deal.sourceAmount, 0),
  };

  const alerts = deals
    .filter((deal) => deal.riskScore >= 50)
    .map((deal) => ({
      id: deal.id,
      customerName: deal.customerName,
      severity: scoreToSeverity(deal.riskScore),
      score: deal.riskScore,
      reasons: deal.riskReasons as string[],
    }));

  return {
    deals,
    quotes,
    metrics,
    alerts,
  };
}

export async function createQuote(input: QuoteRequestInput) {
  const quote = await createFxQuote({
    amount: input.sourceAmount,
    from: input.sourceCurrency,
    to: input.destinationCurrency,
  });

  return prisma.quoteRequest.create({
    data: {
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      sourceCurrency: input.sourceCurrency,
      destinationCurrency: input.destinationCurrency,
      sourceAmount: input.sourceAmount,
      destinationAmount: quote.destinationAmount,
      fxRate: quote.fxRate,
      feeAmount: quote.feeAmount,
      expiresAt: quote.expiresAt,
      providerReference: quote.providerReference,
      providerName: quote.providerName,
    },
  });
}

export async function createDeal(input: DealRequestInput) {
  const [quote, risk] = await Promise.all([
    createQuote(input),
    Promise.resolve(
      evaluateRisk({
        amount: input.sourceAmount,
        sourceCurrency: input.sourceCurrency,
        destinationCurrency: input.destinationCurrency,
        beneficiaryCountry: input.beneficiaryCountry,
        customerEmail: input.customerEmail,
        purpose: input.purpose,
        releaseCondition: input.releaseCondition,
      }),
    ),
  ]);

  const deal = await prisma.escrowDeal.create({
    data: {
      customerName: input.customerName,
      customerEmail: input.customerEmail,
      customerTier: input.sourceAmount >= 10000 ? "BUSINESS" : "VERIFIED",
      sourceCurrency: input.sourceCurrency,
      destinationCurrency: input.destinationCurrency,
      sourceAmount: input.sourceAmount,
      destinationAmount: quote.destinationAmount,
      fxRate: quote.fxRate,
      feeAmount: quote.feeAmount,
      beneficiaryName: input.beneficiaryName,
      beneficiaryCountry: input.beneficiaryCountry,
      payoutMethod: input.payoutMethod,
      purpose: input.purpose,
      releaseCondition: input.releaseCondition,
      tradeStatus: risk.score >= 50 ? "PENDING_REVIEW" : "READY_FOR_ESCROW",
      kycStatus: risk.kycStatus as ReviewStatus,
      sanctionsStatus: risk.sanctionsStatus as ReviewStatus,
      riskScore: risk.score,
      riskReasons: risk.reasons,
      quoteId: quote.id,
    },
  });

  const [escrowIntent, notification] = await Promise.all([
    createEscrowIntent(deal.id),
    notifyDealCreated(input.customerEmail, deal.id),
  ]);

  await prisma.escrowDeal.update({
    where: { id: deal.id },
    data: {
      escrowProvider: escrowIntent.providerName,
      paymentProvider: notification.providerName,
      providerReference: escrowIntent.providerReference,
    },
  });

  const events: Prisma.ActivityEventCreateManyInput[] = [
    {
      dealId: deal.id,
      actor: "system",
      type: "quote.created",
      description: `FX quote ${quote.providerReference} created and reserved for 15 minutes.`,
      metadata: { provider: quote.providerName },
    },
    {
      dealId: deal.id,
      actor: "system",
      type: "risk.scored",
      description: `Risk engine scored this transaction ${risk.score}/100 (${scoreToSeverity(risk.score)}).`,
      metadata: { reasons: risk.reasons },
    },
    {
      dealId: deal.id,
      actor: "system",
      type: "escrow.initialized",
      description: `Escrow instruction ${escrowIntent.providerReference} created with ${escrowIntent.providerName}.`,
      metadata: { provider: escrowIntent.providerName },
    },
    {
      dealId: deal.id,
      actor: "system",
      type: "notification.sent",
      description: `Customer confirmation queued as ${notification.messageId}.`,
      metadata: { provider: notification.providerName },
    },
  ];

  await prisma.activityEvent.createMany({ data: events });

  return prisma.escrowDeal.findUniqueOrThrow({
    where: { id: deal.id },
    include: { events: { orderBy: { createdAt: "desc" } } },
  });
}

export async function updateDealStatus(
  dealId: string,
  tradeStatus: DealStatus,
  note: string,
) {
  const deal = await prisma.escrowDeal.update({
    where: { id: dealId },
    data: { tradeStatus },
  });

  await prisma.activityEvent.create({
    data: {
      dealId,
      actor: "operator",
      type: "deal.status",
      description: note,
      metadata: { tradeStatus },
    },
  });

  return deal;
}
