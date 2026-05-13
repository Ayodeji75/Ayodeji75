import { EscrowStatus, RiskLevel } from "@prisma/client";
import { formatDistanceToNow } from "date-fns";
import { ShieldAlert, ShieldCheck, TimerReset } from "lucide-react";

import { advanceTransactionAction, seedCriticalReviewAction } from "@/app/actions";
import { MetricCard } from "@/components/metric-card";
import { StatusBadge } from "@/components/status-badge";
import { requireAdmin } from "@/lib/auth";
import { getNextAdminAction } from "@/lib/escrow";
import { formatMoney } from "@/lib/money";
import { prisma } from "@/lib/prisma";
import { sentenceCase } from "@/lib/utils";

type Props = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function AdminPage({ searchParams }: Props) {
  await requireAdmin();
  const params = (await searchParams) ?? {};
  const message = typeof params.message === "string" ? params.message : "";
  const error = typeof params.error === "string" ? params.error : "";

  const [transactions, pendingReviews, disputedCount, releasedToday] = await Promise.all([
    prisma.escrowTransaction.findMany({
      orderBy: [{ riskScore: "desc" }, { createdAt: "desc" }],
      include: {
        user: true,
      },
      take: 12,
    }),
    prisma.escrowTransaction.count({
      where: {
        OR: [
          { status: EscrowStatus.UNDER_REVIEW },
          { status: EscrowStatus.PENDING_KYC },
          { riskLevel: { in: [RiskLevel.HIGH, RiskLevel.CRITICAL] } },
        ],
      },
    }),
    prisma.escrowTransaction.count({
      where: { status: EscrowStatus.DISPUTED },
    }),
    prisma.escrowTransaction.count({
      where: {
        status: EscrowStatus.RELEASED,
        updatedAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-200">
            Admin operations
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">
            Risk queue and escrow controls
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-8 text-zinc-300">
            Review every transaction, progress escrow milestones, and escalate suspicious
            activity without leaving the control room.
          </p>
        </div>
      </div>

      {message ? (
        <div className="mt-8 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
          {message}
        </div>
      ) : null}
      {error ? (
        <div className="mt-8 rounded-2xl border border-rose-400/20 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
          {error}
        </div>
      ) : null}

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <MetricCard
          label="Pending reviews"
          value={String(pendingReviews)}
          helper="Need KYC, manual review, or elevated fraud checks"
          icon={<ShieldAlert className="h-5 w-5 text-amber-200" />}
        />
        <MetricCard
          label="Open disputes"
          value={String(disputedCount)}
          helper="Transfers currently prevented from release"
          icon={<TimerReset className="h-5 w-5 text-rose-200" />}
        />
        <MetricCard
          label="Released today"
          value={String(releasedToday)}
          helper="Completed settlements processed today"
          icon={<ShieldCheck className="h-5 w-5 text-emerald-200" />}
        />
      </div>

      <section className="mt-10 rounded-[32px] border border-white/10 bg-white/5 p-6">
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-white">Transaction queue</h2>
          <p className="text-sm text-zinc-400">
            Highest risk and newest transactions appear first.
          </p>
        </div>
        <div className="space-y-5">
          {transactions.map((transaction) => {
            const nextAction = getNextAdminAction(transaction.status);
            const riskReasons = Array.isArray(transaction.riskReasons) ? transaction.riskReasons : [];

            return (
              <div key={transaction.id} className="rounded-[28px] border border-white/10 bg-[#09111e] p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <p className="text-lg font-semibold text-white">{transaction.user.fullName}</p>
                      <StatusBadge value={transaction.status} />
                      <StatusBadge value={transaction.riskLevel} />
                    </div>
                    <div className="text-sm text-zinc-300">
                      <p>
                        {formatMoney(transaction.sourceAmountMinor, transaction.sourceCurrency)} to{" "}
                        {formatMoney(transaction.quotedAmountMinor, transaction.targetCurrency)}
                      </p>
                      <p className="mt-1 text-zinc-400">
                        {transaction.sourceCurrency}/{transaction.targetCurrency} •{" "}
                        {transaction.recipientCountry} • created{" "}
                        {formatDistanceToNow(transaction.createdAt, { addSuffix: true })}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {riskReasons.slice(0, 3).map((reason) => (
                        <span
                          key={String(reason)}
                          className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-300"
                        >
                          {String(reason)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2 lg:w-[380px]">
                    {nextAction ? (
                      <form action={advanceTransactionAction} className="rounded-3xl border border-white/10 bg-white/5 p-4">
                        <input type="hidden" name="transactionId" value={transaction.id} />
                        <input type="hidden" name="nextStatus" value={nextAction} />
                        <label className="block text-xs text-zinc-400">
                          Review note
                          <textarea
                            name="reviewNote"
                            rows={2}
                            className="mt-2 w-full rounded-2xl border border-white/10 bg-[#07111f] px-3 py-2 text-sm text-white outline-none"
                            placeholder={`Move to ${sentenceCase(nextAction)}`}
                          />
                        </label>
                        <button className="mt-3 w-full rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-emerald-300">
                          Move to {sentenceCase(nextAction)}
                        </button>
                      </form>
                    ) : (
                      <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-400">
                        No further escrow action available from this status.
                      </div>
                    )}

                    <form action={seedCriticalReviewAction} className="rounded-3xl border border-rose-300/15 bg-rose-500/8 p-4">
                      <input type="hidden" name="transactionId" value={transaction.id} />
                      <p className="text-sm font-medium text-white">Escalate review</p>
                      <p className="mt-2 text-xs leading-6 text-zinc-300">
                        Force a critical-risk hold to simulate enhanced due diligence or
                        suspicious activity controls.
                      </p>
                      <button className="mt-4 w-full rounded-full border border-rose-300/30 px-4 py-2 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/12">
                        Escalate to critical review
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
