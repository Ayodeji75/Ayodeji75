import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./dev.db",
  }),
});

async function main() {
  await prisma.activityEvent.deleteMany();
  await prisma.escrowDeal.deleteMany();
  await prisma.quoteRequest.deleteMany();

  const quoteA = await prisma.quoteRequest.create({
    data: {
      customerName: "Ada Okafor",
      customerEmail: "ada@afriimports.co",
      sourceCurrency: "USD",
      destinationCurrency: "NGN",
      sourceAmount: 6200,
      destinationAmount: 9113380,
      fxRate: 1490,
      feeAmount: 93,
      providerReference: "FX-SEED-001",
      providerName: "Mock FX Oracle",
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    },
  });

  const quoteB = await prisma.quoteRequest.create({
    data: {
      customerName: "Kojo Mensah",
      customerEmail: "kojo@northtrade.io",
      sourceCurrency: "EUR",
      destinationCurrency: "GHS",
      sourceAmount: 2800,
      destinationAmount: 45510.4,
      fxRate: 16.4,
      feeAmount: 42,
      providerReference: "FX-SEED-002",
      providerName: "Mock FX Oracle",
      expiresAt: new Date(Date.now() + 15 * 60 * 1000),
    },
  });

  const dealA = await prisma.escrowDeal.create({
    data: {
      customerName: "Ada Okafor",
      customerEmail: "ada@afriimports.co",
      customerTier: "BUSINESS",
      sourceCurrency: "USD",
      destinationCurrency: "NGN",
      sourceAmount: 6200,
      destinationAmount: 9113380,
      fxRate: 1490,
      feeAmount: 93,
      beneficiaryName: "Kano Steel Works",
      beneficiaryCountry: "Nigeria",
      payoutMethod: "Bank transfer",
      purpose: "Inventory settlement for approved supplier invoice.",
      releaseCondition: "Release on invoice approval",
      tradeStatus: "IN_ESCROW",
      kycStatus: "CLEARED",
      sanctionsStatus: "CLEARED",
      riskScore: 34,
      riskReasons: ["Cross-currency exchange corridor requires rate verification."],
      providerReference: "ESCROW-SEED-001",
      escrowProvider: "Stripe Treasury / MANGOPAY adapter",
      paymentProvider: "Resend + Twilio adapter",
      quoteId: quoteA.id,
    },
  });

  const dealB = await prisma.escrowDeal.create({
    data: {
      customerName: "Kojo Mensah",
      customerEmail: "kojo@northtrade.io",
      customerTier: "VERIFIED",
      sourceCurrency: "EUR",
      destinationCurrency: "GHS",
      sourceAmount: 2800,
      destinationAmount: 45510.4,
      fxRate: 16.4,
      feeAmount: 42,
      beneficiaryName: "Tema Distribution Hub",
      beneficiaryCountry: "Ghana",
      payoutMethod: "Merchant settlement",
      purpose: "Escrow-backed release for wholesale order delivery proof.",
      releaseCondition: "Release on milestone delivery proof",
      tradeStatus: "PENDING_REVIEW",
      kycStatus: "PENDING",
      sanctionsStatus: "CLEARED",
      riskScore: 56,
      riskReasons: [
        "Cross-currency exchange corridor requires rate verification.",
        "Manual release evidence is needed before escrow release.",
      ],
      providerReference: "ESCROW-SEED-002",
      escrowProvider: "Stripe Treasury / MANGOPAY adapter",
      paymentProvider: "Resend + Twilio adapter",
      quoteId: quoteB.id,
    },
  });

  await prisma.activityEvent.createMany({
    data: [
      {
        dealId: dealA.id,
        actor: "system",
        type: "deal.created",
        description: "Deal funded and moved into escrow.",
        metadata: { state: "IN_ESCROW" },
      },
      {
        dealId: dealA.id,
        actor: "compliance",
        type: "kyc.cleared",
        description: "Business KYC passed enhanced review.",
        metadata: { reviewer: "ops@MyMoni" },
      },
      {
        dealId: dealB.id,
        actor: "system",
        type: "deal.created",
        description: "Deal created and routed to manual review.",
        metadata: { state: "PENDING_REVIEW" },
      },
      {
        dealId: dealB.id,
        actor: "risk-engine",
        type: "risk.alert",
        description: "Escrow release proof required before settlement.",
        metadata: { score: 56 },
      },
    ],
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
