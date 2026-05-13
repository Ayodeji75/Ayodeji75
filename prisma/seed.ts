import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { EscrowStatus, KycStatus, RiskLevel, Role, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({
    url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
  }),
});

async function main() {
  await prisma.fraudCheck.deleteMany();
  await prisma.auditEvent.deleteMany();
  await prisma.notificationLog.deleteMany();
  await prisma.escrowTransaction.deleteMany();
  await prisma.quote.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash("Passw0rd!", 12);

  const admin = await prisma.user.create({
    data: {
      email: "admin@mymoni.app",
      fullName: "MyMoni Operations",
      country: "United Kingdom",
      role: Role.ADMIN,
      kycStatus: KycStatus.VERIFIED,
      passwordHash,
    },
  });

  const customer = await prisma.user.create({
    data: {
      email: "customer@mymoni.app",
      fullName: "Jane Customer",
      phone: "+234800000000",
      country: "Nigeria",
      role: Role.CUSTOMER,
      kycStatus: KycStatus.VERIFIED,
      passwordHash,
    },
  });

  const pendingCustomer = await prisma.user.create({
    data: {
      email: "pending@mymoni.app",
      fullName: "Pending Review",
      country: "Ghana",
      role: Role.CUSTOMER,
      kycStatus: KycStatus.PENDING,
      passwordHash,
    },
  });

  const quoteOne = await prisma.quote.create({
    data: {
      userId: customer.id,
      sourceCurrency: "USD",
      targetCurrency: "NGN",
      sourceAmountMinor: 250000,
      quotedAmountMinor: 355250000,
      rate: 1450,
      feeAmountMinor: 4500,
      provider: "mock",
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  const released = await prisma.escrowTransaction.create({
    data: {
      userId: customer.id,
      quoteId: quoteOne.id,
      status: EscrowStatus.RELEASED,
      sourceCurrency: "USD",
      targetCurrency: "NGN",
      sourceAmountMinor: 250000,
      quotedAmountMinor: 355250000,
      feeAmountMinor: 4500,
      rate: 1450,
      payoutMethod: "bank payout",
      fundingMethod: "bank transfer",
      recipientName: "Amina Yusuf",
      recipientCountry: "Nigeria",
      recipientAccount: "0580001234",
      purpose: "Invoice settlement for supply order",
      riskScore: 18,
      riskLevel: RiskLevel.LOW,
      riskReasons: ["Verified customer with prior history."],
      fraudProvider: "mock",
      fraudReference: "mock_release",
      fraudDecision: "approve",
      escrowProvider: "mock",
      escrowReference: "escrow_release",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 40),
      updatedAt: new Date(Date.now() - 1000 * 60 * 60 * 2),
    },
  });

  await prisma.fraudCheck.create({
    data: {
      transactionId: released.id,
      provider: "mock",
      score: 18,
      level: RiskLevel.LOW,
      decision: "approve",
      signals: {
        reasons: ["Verified customer with prior history."],
      },
    },
  });

  const quoteTwo = await prisma.quote.create({
    data: {
      userId: customer.id,
      sourceCurrency: "GBP",
      targetCurrency: "KES",
      sourceAmountMinor: 90000,
      quotedAmountMinor: 14094000,
      rate: 163,
      feeAmountMinor: 1620,
      provider: "mock",
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  const inEscrow = await prisma.escrowTransaction.create({
    data: {
      userId: customer.id,
      quoteId: quoteTwo.id,
      status: EscrowStatus.IN_ESCROW,
      sourceCurrency: "GBP",
      targetCurrency: "KES",
      sourceAmountMinor: 90000,
      quotedAmountMinor: 14094000,
      feeAmountMinor: 1620,
      rate: 163,
      payoutMethod: "mobile wallet",
      fundingMethod: "wallet balance",
      recipientName: "Peter Mwangi",
      recipientCountry: "Kenya",
      recipientAccount: "MPESA2540092",
      purpose: "Family support payment for school fees",
      riskScore: 42,
      riskLevel: RiskLevel.MEDIUM,
      riskReasons: ["Cross-border settlement route needs sanctions screening."],
      fraudProvider: "mock",
      fraudReference: "mock_escrow",
      fraudDecision: "approve",
      escrowProvider: "mock",
      escrowReference: "escrow_hold",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 16),
      updatedAt: new Date(Date.now() - 1000 * 60 * 30),
    },
  });

  await prisma.fraudCheck.create({
    data: {
      transactionId: inEscrow.id,
      provider: "mock",
      score: 42,
      level: RiskLevel.MEDIUM,
      decision: "approve",
      signals: {
        reasons: ["Cross-border settlement route needs sanctions screening."],
      },
    },
  });

  const quoteThree = await prisma.quote.create({
    data: {
      userId: pendingCustomer.id,
      sourceCurrency: "EUR",
      targetCurrency: "GHS",
      sourceAmountMinor: 650000,
      quotedAmountMinor: 10607900,
      rate: 16.6,
      feeAmountMinor: 11700,
      provider: "mock",
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    },
  });

  const underReview = await prisma.escrowTransaction.create({
    data: {
      userId: pendingCustomer.id,
      quoteId: quoteThree.id,
      status: EscrowStatus.PENDING_KYC,
      sourceCurrency: "EUR",
      targetCurrency: "GHS",
      sourceAmountMinor: 650000,
      quotedAmountMinor: 10607900,
      feeAmountMinor: 11700,
      rate: 16.6,
      payoutMethod: "cash pickup",
      fundingMethod: "debit card",
      recipientName: "Kofi Mensah",
      recipientCountry: "Ghana",
      recipientAccount: "CASHPICKUP9921",
      purpose: "Urgent supplier payment awaiting documentation",
      riskScore: 78,
      riskLevel: RiskLevel.CRITICAL,
      riskReasons: [
        "Identity verification is not complete.",
        "Transfer amount exceeds the enhanced review threshold.",
        "Payout method is harder to recover after release.",
      ],
      fraudProvider: "mock",
      fraudReference: "mock_risk",
      fraudDecision: "block",
      escrowProvider: "mock",
      escrowReference: "escrow_pending",
    },
  });

  await prisma.fraudCheck.create({
    data: {
      transactionId: underReview.id,
      provider: "mock",
      score: 78,
      level: RiskLevel.CRITICAL,
      decision: "block",
      signals: {
        reasons: [
          "Identity verification is not complete.",
          "Transfer amount exceeds the enhanced review threshold.",
          "Payout method is harder to recover after release.",
        ],
      },
    },
  });

  await prisma.auditEvent.createMany({
    data: [
      {
        actorId: customer.id,
        transactionId: released.id,
        action: "transaction.released",
        details: { note: "Seeded released transfer" },
      },
      {
        actorId: customer.id,
        transactionId: inEscrow.id,
        action: "transaction.in_escrow",
        details: { note: "Seeded active escrow transfer" },
      },
      {
        actorId: admin.id,
        transactionId: underReview.id,
        action: "transaction.pending_kyc",
        details: { note: "Seeded high-risk queue item" },
      },
    ],
  });

  console.log("Seeded MyMoni demo data.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
