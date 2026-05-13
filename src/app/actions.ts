"use server";

import { EscrowStatus, KycStatus, RiskLevel, Role } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import {
  createSession,
  destroySession,
  hashPassword,
  requireAdmin,
  requireUser,
  verifyPassword,
} from "@/lib/auth";
import { assertEscrowTransition } from "@/lib/escrow";
import { runFraudScreening } from "@/lib/integrations/fraud";
import { provisionEscrowReference } from "@/lib/integrations/escrow";
import { submitKycVerification } from "@/lib/integrations/kyc";
import { sendEmailNotification } from "@/lib/integrations/notifications";
import { getFxQuote } from "@/lib/integrations/rates";
import { parseMoneyInput } from "@/lib/money";
import { prisma } from "@/lib/prisma";

const signupSchema = z.object({
  fullName: z.string().min(3).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(100),
  country: z.string().min(2).max(56),
  phone: z.string().min(7).max(20).optional(),
});

const transactionSchema = z.object({
  sourceCurrency: z.string().length(3),
  targetCurrency: z.string().length(3),
  payoutMethod: z.string().min(3).max(50),
  fundingMethod: z.string().min(3).max(50),
  recipientName: z.string().min(3).max(80),
  recipientCountry: z.string().min(2).max(56),
  recipientAccount: z.string().min(8).max(64),
  purpose: z.string().min(12).max(240),
});

export async function signupAction(formData: FormData) {
  const parsed = signupSchema.safeParse({
    fullName: formData.get("fullName"),
    email: formData.get("email"),
    password: formData.get("password"),
    country: formData.get("country"),
    phone: formData.get("phone") || undefined,
  });

  if (!parsed.success) {
    redirect("/signup?error=Please complete all required fields.");
  }

  const email = parsed.data.email.toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    redirect("/login?error=An account already exists for that email.");
  }

  const user = await prisma.user.create({
    data: {
      email,
      passwordHash: await hashPassword(parsed.data.password),
      fullName: parsed.data.fullName,
      country: parsed.data.country,
      phone: parsed.data.phone,
      role: Role.CUSTOMER,
    },
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "user.signup",
      details: {
        email: user.email,
      },
    },
  });

  await sendEmailNotification({
    userId: user.id,
    email: user.email,
    template: "welcome",
    subject: "Welcome to MyMoni",
    body: "Your account is ready. Complete KYC, request a quote, and move funds with escrow protection.",
  });

  await createSession(user.id);
  redirect("/dashboard");
}

export async function loginAction(formData: FormData) {
  const email = String(formData.get("email") || "").toLowerCase();
  const password = String(formData.get("password") || "");

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    redirect("/login?error=Incorrect email or password.");
  }

  await createSession(user.id);
  redirect(user.role === Role.ADMIN ? "/admin" : "/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}

export async function completeKycAction() {
  const user = await requireUser();
  const result = await submitKycVerification(user);

  await prisma.user.update({
    where: { id: user.id },
    data: {
      kycStatus: result.status,
      kycProviderRef: result.reference,
    },
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      action: "kyc.submitted",
      details: {
        provider: result.provider,
        status: result.status,
      },
    },
  });

  await sendEmailNotification({
    userId: user.id,
    email: user.email,
    template: "kyc-status",
    subject: "MyMoni KYC status updated",
    body:
      result.status === KycStatus.VERIFIED
        ? "Your identity verification is complete. You can now progress transactions into escrow."
        : "Your identity verification has been submitted and is awaiting provider review.",
  });

  revalidatePath("/dashboard");
  redirect("/dashboard?message=KYC updated");
}

export async function createTransactionAction(formData: FormData) {
  const user = await requireUser();
  const parsed = transactionSchema.safeParse({
    sourceCurrency: String(formData.get("sourceCurrency") || "").toUpperCase(),
    targetCurrency: String(formData.get("targetCurrency") || "").toUpperCase(),
    payoutMethod: formData.get("payoutMethod"),
    fundingMethod: formData.get("fundingMethod"),
    recipientName: formData.get("recipientName"),
    recipientCountry: formData.get("recipientCountry"),
    recipientAccount: formData.get("recipientAccount"),
    purpose: formData.get("purpose"),
  });

  if (!parsed.success) {
    redirect("/dashboard?error=Review the transfer form and try again.");
  }

  const sourceAmountMinor = parseMoneyInput(formData.get("sourceAmount"), parsed.data.sourceCurrency);
  const quote = await getFxQuote({
    sourceCurrency: parsed.data.sourceCurrency,
    targetCurrency: parsed.data.targetCurrency,
    sourceAmountMinor,
  });

  const priorCompletedTransactions = await prisma.escrowTransaction.count({
    where: {
      userId: user.id,
      status: EscrowStatus.RELEASED,
    },
  });

  const fraud = await runFraudScreening({
    userKycStatus: user.kycStatus,
    amountMinor: sourceAmountMinor,
    sourceCountry: user.country,
    recipientCountry: parsed.data.recipientCountry,
    fundingMethod: parsed.data.fundingMethod,
    payoutMethod: parsed.data.payoutMethod,
    purpose: parsed.data.purpose,
    recipientAccount: parsed.data.recipientAccount,
    priorCompletedTransactions,
  });

  const initialStatus =
    user.kycStatus !== KycStatus.VERIFIED
      ? EscrowStatus.PENDING_KYC
      : fraud.decision === "approve"
        ? EscrowStatus.READY_TO_FUND
        : EscrowStatus.UNDER_REVIEW;

  const created = await prisma.$transaction(async (tx) => {
    const savedQuote = await tx.quote.create({
      data: {
        userId: user.id,
        sourceCurrency: parsed.data.sourceCurrency,
        targetCurrency: parsed.data.targetCurrency,
        sourceAmountMinor,
        quotedAmountMinor: quote.quotedAmountMinor,
        rate: quote.rate,
        feeAmountMinor: quote.feeAmountMinor,
        provider: quote.provider,
        expiresAt: quote.expiresAt,
      },
    });

    const transaction = await tx.escrowTransaction.create({
      data: {
        userId: user.id,
        quoteId: savedQuote.id,
        status: initialStatus,
        sourceCurrency: parsed.data.sourceCurrency,
        targetCurrency: parsed.data.targetCurrency,
        sourceAmountMinor,
        quotedAmountMinor: quote.quotedAmountMinor,
        feeAmountMinor: quote.feeAmountMinor,
        rate: quote.rate,
        payoutMethod: parsed.data.payoutMethod,
        fundingMethod: parsed.data.fundingMethod,
        recipientName: parsed.data.recipientName,
        recipientCountry: parsed.data.recipientCountry,
        recipientAccount: parsed.data.recipientAccount,
        purpose: parsed.data.purpose,
        riskScore: fraud.score,
        riskLevel: fraud.level,
        riskReasons: fraud.reasons,
        fraudProvider: fraud.provider,
        fraudReference: fraud.reference,
        fraudDecision: fraud.decision,
      },
    });

    await tx.fraudCheck.create({
      data: {
        transactionId: transaction.id,
        provider: fraud.provider,
        score: fraud.score,
        level: fraud.level,
        decision: fraud.decision,
        signals: {
          reasons: fraud.reasons,
        },
      },
    });

    await tx.auditEvent.create({
      data: {
        actorId: user.id,
        transactionId: transaction.id,
        action: "transaction.created",
        details: {
          status: initialStatus,
          provider: quote.provider,
        },
      },
    });

    return transaction;
  });

  const escrow = await provisionEscrowReference(created.id);
  await prisma.escrowTransaction.update({
    where: { id: created.id },
    data: {
      escrowProvider: escrow.provider,
      escrowReference: escrow.reference,
    },
  });

  await sendEmailNotification({
    userId: user.id,
    email: user.email,
    template: "transaction-created",
    subject: "Your MyMoni transfer request has been created",
    body: `We created your escrow-backed transfer request and assigned it the status ${initialStatus}.`,
  });

  revalidatePath("/dashboard");
  revalidatePath("/admin");
  redirect(`/transactions/${created.id}?message=Transfer created`);
}

export async function raiseDisputeAction(formData: FormData) {
  const user = await requireUser();
  const transactionId = String(formData.get("transactionId") || "");
  const disputeReason = String(formData.get("disputeReason") || "").trim();

  const transaction = await prisma.escrowTransaction.findFirst({
    where: {
      id: transactionId,
      userId: user.id,
    },
  });

  if (!transaction) {
    redirect("/dashboard?error=Transaction not found.");
  }

  assertEscrowTransition(transaction.status, EscrowStatus.DISPUTED);

  await prisma.escrowTransaction.update({
    where: { id: transaction.id },
    data: {
      status: EscrowStatus.DISPUTED,
      disputeReason: disputeReason || "Customer requested review.",
    },
  });

  await prisma.auditEvent.create({
    data: {
      actorId: user.id,
      transactionId: transaction.id,
      action: "transaction.disputed",
      details: {
        reason: disputeReason,
      },
    },
  });

  revalidatePath(`/transactions/${transaction.id}`);
  revalidatePath("/admin");
  redirect(`/transactions/${transaction.id}?message=Dispute raised`);
}

export async function advanceTransactionAction(formData: FormData) {
  const admin = await requireAdmin();
  const transactionId = String(formData.get("transactionId") || "");
  const nextStatus = String(formData.get("nextStatus") || "") as EscrowStatus;
  const reviewNote = String(formData.get("reviewNote") || "").trim();

  const transaction = await prisma.escrowTransaction.findUnique({
    where: { id: transactionId },
    include: { user: true },
  });

  if (!transaction) {
    redirect("/admin?error=Transaction not found.");
  }

  if (!Object.values(EscrowStatus).includes(nextStatus)) {
    redirect("/admin?error=Invalid target status.");
  }

  assertEscrowTransition(transaction.status, nextStatus);

  const data: {
    status: EscrowStatus;
    disputeReason?: string | null;
    escrowProvider?: string;
    escrowReference?: string;
  } = {
    status: nextStatus,
  };

  if (nextStatus !== EscrowStatus.DISPUTED) {
    data.disputeReason = null;
  }

  if ((nextStatus === EscrowStatus.FUNDS_SECURED || nextStatus === EscrowStatus.IN_ESCROW) && !transaction.escrowReference) {
    const escrow = await provisionEscrowReference(transaction.id);
    data.escrowProvider = escrow.provider;
    data.escrowReference = escrow.reference;
  }

  if (nextStatus === EscrowStatus.DISPUTED) {
    data.disputeReason = reviewNote || "Escalated by operations team.";
  }

  await prisma.escrowTransaction.update({
    where: { id: transaction.id },
    data,
  });

  if (nextStatus === EscrowStatus.RELEASED && transaction.user.kycStatus !== KycStatus.VERIFIED) {
    await prisma.user.update({
      where: { id: transaction.userId },
      data: {
        kycStatus: KycStatus.VERIFIED,
      },
    });
  }

  await prisma.auditEvent.create({
    data: {
      actorId: admin.id,
      transactionId: transaction.id,
      action: "transaction.status.updated",
      details: {
        from: transaction.status,
        to: nextStatus,
        note: reviewNote,
      },
    },
  });

  await sendEmailNotification({
    userId: transaction.userId,
    email: transaction.user.email,
    template: "transaction-status-updated",
    subject: "Your MyMoni transfer status changed",
    body: `Operations changed your transfer from ${transaction.status} to ${nextStatus}.`,
  });

  revalidatePath("/admin");
  revalidatePath("/dashboard");
  revalidatePath(`/transactions/${transaction.id}`);
  redirect(`/admin?message=Transaction moved to ${nextStatus}`);
}

export async function seedCriticalReviewAction(formData: FormData) {
  const admin = await requireAdmin();
  const transactionId = String(formData.get("transactionId") || "");

  const transaction = await prisma.escrowTransaction.findUnique({
    where: { id: transactionId },
  });

  if (!transaction) {
    redirect("/admin?error=Transaction not found.");
  }

  await prisma.escrowTransaction.update({
    where: { id: transaction.id },
    data: {
      riskLevel: RiskLevel.CRITICAL,
      riskScore: Math.max(transaction.riskScore, 85),
      fraudDecision: "block",
      status: EscrowStatus.UNDER_REVIEW,
      riskReasons: [
        ...(Array.isArray(transaction.riskReasons) ? transaction.riskReasons : []),
        "Escalated by operations for enhanced due diligence.",
      ],
    },
  });

  await prisma.auditEvent.create({
    data: {
      actorId: admin.id,
      transactionId: transaction.id,
      action: "transaction.escalated",
      details: {
        reason: "Enhanced due diligence triggered by admin.",
      },
    },
  });

  revalidatePath("/admin");
  redirect("/admin?message=Transaction escalated");
}
