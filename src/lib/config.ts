export const APP_NAME = "MyMoni";
export const APP_TAGLINE =
  "Cross-border exchange with escrow-first fraud protection.";

export const SUPPORTED_CORRIDORS = [
  { from: "USD", to: "NGN", label: "US Dollar to Nigerian Naira" },
  { from: "GBP", to: "NGN", label: "British Pound to Nigerian Naira" },
  { from: "EUR", to: "NGN", label: "Euro to Nigerian Naira" },
  { from: "USD", to: "KES", label: "US Dollar to Kenyan Shilling" },
  { from: "USD", to: "GHS", label: "US Dollar to Ghanaian Cedi" },
  { from: "EUR", to: "GHS", label: "Euro to Ghanaian Cedi" },
] as const;

export const BENEFICIARY_COUNTRIES = [
  "Nigeria",
  "Kenya",
  "Ghana",
  "United Kingdom",
  "United States",
  "Canada",
  "United Arab Emirates",
];

export const PAYOUT_METHODS = [
  "Bank transfer",
  "Mobile money",
  "Wallet payout",
  "Merchant settlement",
];

export const RELEASE_CONDITIONS = [
  "Release on beneficiary confirmation",
  "Release on invoice approval",
  "Release after compliance approval",
  "Release on milestone delivery proof",
];

export const RISKY_KEYWORDS = ["crypto", "gift card", "cash", "urgent", "proxy"];
export const HIGH_RISK_COUNTRIES = ["United Arab Emirates"];

export const PROVIDER_CONFIG = {
  fx: process.env.FX_PROVIDER_NAME ?? "Mock FX Oracle",
  kyc: process.env.KYC_PROVIDER_NAME ?? "Persona / Sumsub adapter",
  sanctions:
    process.env.SANCTIONS_PROVIDER_NAME ?? "ComplyAdvantage adapter",
  escrow: process.env.ESCROW_PROVIDER_NAME ?? "Stripe Treasury / MANGOPAY adapter",
  notifications:
    process.env.NOTIFICATION_PROVIDER_NAME ?? "Resend + Twilio adapter",
};
