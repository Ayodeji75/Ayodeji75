import { EscrowStatus, KycStatus, RiskLevel } from "@prisma/client";

import { cn, sentenceCase } from "@/lib/utils";

type BadgeValue = EscrowStatus | KycStatus | RiskLevel | string;

const toneMap: Record<string, string> = {
  VERIFIED: "bg-emerald-500/15 text-emerald-200 ring-emerald-400/30",
  RELEASED: "bg-emerald-500/15 text-emerald-200 ring-emerald-400/30",
  READY_TO_FUND: "bg-sky-500/15 text-sky-200 ring-sky-400/30",
  IN_ESCROW: "bg-cyan-500/15 text-cyan-200 ring-cyan-400/30",
  FUNDS_SECURED: "bg-blue-500/15 text-blue-200 ring-blue-400/30",
  PENDING: "bg-amber-500/15 text-amber-200 ring-amber-400/30",
  PENDING_KYC: "bg-amber-500/15 text-amber-200 ring-amber-400/30",
  UNDER_REVIEW: "bg-orange-500/15 text-orange-200 ring-orange-400/30",
  MEDIUM: "bg-yellow-500/15 text-yellow-200 ring-yellow-400/30",
  HIGH: "bg-orange-500/15 text-orange-200 ring-orange-400/30",
  CRITICAL: "bg-rose-500/15 text-rose-200 ring-rose-400/30",
  DISPUTED: "bg-rose-500/15 text-rose-200 ring-rose-400/30",
  CANCELLED: "bg-zinc-500/15 text-zinc-200 ring-zinc-400/30",
  NOT_STARTED: "bg-zinc-500/15 text-zinc-200 ring-zinc-400/30",
  LOW: "bg-emerald-500/15 text-emerald-200 ring-emerald-400/30",
  REJECTED: "bg-rose-500/15 text-rose-200 ring-rose-400/30",
};

export function StatusBadge({ value }: { value: BadgeValue }) {
  const key = value.toString().toUpperCase();

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset",
        toneMap[key] ?? "bg-zinc-500/15 text-zinc-200 ring-zinc-400/30",
      )}
    >
      {sentenceCase(key)}
    </span>
  );
}
