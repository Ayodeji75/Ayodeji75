import type { EscrowStatus, EscrowTransaction, ExchangeRequest } from "../domain";
import { assessExchangeRisk } from "./riskEngine";

const statusLabels: Record<EscrowStatus, string> = {
  quote_created: "Quote created",
  kyc_required: "KYC required",
  awaiting_funding: "Awaiting funding",
  funds_secured: "Funds secured",
  counterparty_confirmed: "Counterparty confirmed",
  release_pending: "Release pending",
  released: "Released",
  disputed: "Disputed",
  cancelled: "Cancelled",
};

export function createEscrowTransaction(request: ExchangeRequest): EscrowTransaction {
  const risk = assessExchangeRisk(request);
  const feeAmount = request.sourceAmount * request.feePercent;
  const targetAmount = (request.sourceAmount - feeAmount) * request.exchangeRate;
  const requiresKyc = request.sender.kycStatus !== "verified";
  const status: EscrowStatus =
    risk.action === "reject"
      ? "cancelled"
      : requiresKyc
        ? "kyc_required"
        : risk.action === "hold_in_escrow"
          ? "funds_secured"
          : "awaiting_funding";

  return {
    id: `esc-${request.id}`,
    request,
    targetAmount,
    feeAmount,
    status,
    risk,
    auditTrail: [
      {
        id: "evt-001",
        at: request.createdAt,
        actor: "MyMoni Risk Engine",
        title: "Risk assessment completed",
        detail: `${risk.level.toUpperCase()} risk score ${risk.score}; action: ${risk.action.replaceAll("_", " ")}.`,
      },
      {
        id: "evt-002",
        at: new Date(new Date(request.createdAt).getTime() + 120_000).toISOString(),
        actor: "Escrow Orchestrator",
        title: statusLabels[status],
        detail: getStatusDetail(status),
      },
    ],
  };
}

export function getStatusDetail(status: EscrowStatus) {
  switch (status) {
    case "kyc_required":
      return "Funds cannot be accepted until identity verification and AML screening pass.";
    case "funds_secured":
      return "Funds are isolated in escrow while compliance reviews the transaction.";
    case "awaiting_funding":
      return "Sender can fund escrow through an approved payment rail.";
    case "cancelled":
      return "Transfer is blocked before funds move.";
    default:
      return "Escrow state updated.";
  }
}

export function getEscrowProgress(status: EscrowStatus) {
  const steps: EscrowStatus[] = [
    "quote_created",
    "kyc_required",
    "awaiting_funding",
    "funds_secured",
    "counterparty_confirmed",
    "release_pending",
    "released",
  ];

  if (status === "cancelled" || status === "disputed") {
    return { steps, activeIndex: -1 };
  }

  return {
    steps,
    activeIndex: Math.max(0, steps.indexOf(status)),
  };
}

export function getStatusLabel(status: EscrowStatus) {
  return statusLabels[status];
}
