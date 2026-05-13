import type { IntegrationItem } from "../domain";

export const integrationChecklist: IntegrationItem[] = [
  {
    name: "Sumsub or Onfido",
    category: "KYC/AML",
    status: "needs_credentials",
    envVars: ["KYB_KYC_PROVIDER", "KYC_API_KEY", "KYC_WEBHOOK_SECRET"],
    description:
      "Identity verification, liveness checks, sanctions, PEP screening, and webhook callbacks for approval changes.",
  },
  {
    name: "Frankfurter / Fixer / Open Exchange Rates",
    category: "FX Rates",
    status: "sandbox",
    envVars: ["FX_RATE_PROVIDER", "FX_RATE_API_KEY"],
    description:
      "Live indicative exchange rates with spread controls; demo rates are bundled for local MVP operation.",
  },
  {
    name: "Paystack, Flutterwave, or Stripe Connect",
    category: "Payments",
    status: "needs_credentials",
    envVars: ["PAYMENT_PROVIDER", "PAYMENT_SECRET_KEY", "PAYMENT_WEBHOOK_SECRET"],
    description:
      "Collection, payout, and payment event webhooks. Real escrow settlement requires the provider's regulated flow.",
  },
  {
    name: "Escrow ledger",
    category: "Escrow",
    status: "ready",
    envVars: ["ESCROW_HOLDING_ACCOUNT_ID", "ESCROW_RELEASE_APPROVER_ROLE"],
    description:
      "State machine and immutable audit trail are implemented; connect to a licensed custodial account before launch.",
  },
  {
    name: "MyMoni risk engine",
    category: "Risk",
    status: "ready",
    envVars: ["RISK_REVIEW_THRESHOLD", "RISK_BLOCK_THRESHOLD"],
    description:
      "Rules-based MVP scoring for KYC status, transaction size, sanctions, PEP, corridor risk, velocity, and device trust.",
  },
  {
    name: "Email/SMS notifications",
    category: "Notifications",
    status: "needs_credentials",
    envVars: ["NOTIFICATION_PROVIDER", "NOTIFICATION_API_KEY"],
    description:
      "Customer and operations notifications for KYC status, funding received, dispute opened, and release completed.",
  },
];

export function getLaunchReadinessScore(items: IntegrationItem[]) {
  const readyWeight = items.reduce((score, item) => {
    if (item.status === "ready") return score + 1;
    if (item.status === "sandbox") return score + 0.5;
    return score;
  }, 0);

  return Math.round((readyWeight / items.length) * 100);
}
