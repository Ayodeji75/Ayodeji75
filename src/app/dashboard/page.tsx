import Link from "next/link";
import { EscrowStatus } from "@prisma/client";
import { formatDistanceToNow } from "date-fns";
import { AlertTriangle, ArrowRightLeft, CheckCheck, Shield, WalletCards } from "lucide-react";

import { completeKycAction, createTransactionAction } from "@/app/actions";
import { MetricCard } from "@/components/metric-card";
import { StatusBadge } from "@/components/status-badge";
import { requireUser } from "@/lib/auth";
import { formatMoney } from "@/lib/money";
import { prisma } from "@/lib/prisma";

type Props = {
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

export default async function DashboardPage({ searchParams }: Props) {
  const user = await requireUser();
  const params = (await searchParams) ?? {};
  const message = typeof params.message === "string" ? params.message : "";
  const error = typeof params.error === "string" ? params.error : "";

  const [transactions, activeCount, releasedCount, highRiskCount] = await Promise.all([
    prisma.escrowTransaction.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.escrowTransaction.count({
      where: {
        userId: user.id,
        status: {
          in: [EscrowStatus.PENDING_KYC, EscrowStatus.UNDER_REVIEW, EscrowStatus.READY_TO_FUND, EscrowStatus.FUNDS_SECURED, EscrowStatus.IN_ESCROW],
        },
      },
    }),
    prisma.escrowTransaction.count({
      where: { userId: user.id, status: EscrowStatus.RELEASED },
    }),
    prisma.escrowTransaction.count({
      where: {
        userId: user.id,
        riskLevel: {
          in: ["HIGH", "CRITICAL"],
        },
      },
    }),
  ]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-200">
            Customer dashboard
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">
            Hello, {user.fullName.split(" ")[0]}
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-8 text-zinc-300">
            Request quotes, move funds into escrow, and monitor release decisions from one
            place.
          </p>
        </div>

        <div className="rounded-3xl border border-white/10 bg-white/5 px-5 py-4">
          <p className="text-sm text-zinc-400">KYC status</p>
          <div className="mt-2 flex items-center gap-3">
            <StatusBadge value={user.kycStatus} />
            {user.kycStatus !== "VERIFIED" ? (
              <form action={completeKycAction}>
                <button className="rounded-full bg-emerald-400 px-4 py-2 text-sm font-semibold text-slate-900 transition hover:bg-emerald-300">
                  Complete KYC (demo)
                </button>
              </form>
            ) : null}
          </div>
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
          label="Active transfers"
          value={String(activeCount)}
          helper="Transfers still moving through trust checks"
          icon={<ArrowRightLeft className="h-5 w-5 text-emerald-200" />}
        />
        <MetricCard
          label="Released transfers"
          value={String(releasedCount)}
          helper="Successfully settled transactions"
          icon={<CheckCheck className="h-5 w-5 text-sky-200" />}
        />
        <MetricCard
          label="Enhanced review flags"
          value={String(highRiskCount)}
          helper="Transfers scored high or critical"
          icon={<Shield className="h-5 w-5 text-amber-200" />}
        />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-[0.92fr_1.08fr]">
        <section className="rounded-[32px] border border-white/10 bg-white/5 p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-emerald-400/10 p-3 text-emerald-200">
              <WalletCards className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-white">Create a transfer request</h2>
              <p className="text-sm text-zinc-400">
                Quotes are generated instantly and locked into an escrow workflow.
              </p>
            </div>
          </div>

          <form action={createTransactionAction} className="mt-6 space-y-5">
            <div className="grid gap-5 md:grid-cols-3">
              <div>
                <label className="mb-2 block text-sm text-zinc-300">Source currency</label>
                <select
                  name="sourceCurrency"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  defaultValue="USD"
                >
                  {["USD", "NGN", "GBP", "EUR"].map((currency) => (
                    <option key={currency} value={currency} className="bg-slate-900">
                      {currency}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm text-zinc-300">Target currency</label>
                <select
                  name="targetCurrency"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  defaultValue="NGN"
                >
                  {["NGN", "USD", "GBP", "EUR", "GHS", "KES"].map((currency) => (
                    <option key={currency} value={currency} className="bg-slate-900">
                      {currency}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm text-zinc-300">Amount</label>
                <input
                  name="sourceAmount"
                  type="number"
                  step="0.01"
                  min="1"
                  required
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  placeholder="1200"
                />
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-zinc-300">Funding method</label>
                <select
                  name="fundingMethod"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  defaultValue="bank transfer"
                >
                  {["bank transfer", "debit card", "wallet balance"].map((method) => (
                    <option key={method} value={method} className="bg-slate-900">
                      {method}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-2 block text-sm text-zinc-300">Payout method</label>
                <select
                  name="payoutMethod"
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  defaultValue="bank payout"
                >
                  {["bank payout", "mobile wallet", "cash pickup"].map((method) => (
                    <option key={method} value={method} className="bg-slate-900">
                      {method}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-zinc-300">Recipient name</label>
                <input
                  name="recipientName"
                  required
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  placeholder="Amina Yusuf"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-zinc-300">Recipient country</label>
                <input
                  name="recipientCountry"
                  required
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  placeholder="Nigeria"
                />
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm text-zinc-300">Recipient account</label>
                <input
                  name="recipientAccount"
                  required
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  placeholder="Bank or wallet reference"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm text-zinc-300">Purpose</label>
                <input
                  name="purpose"
                  required
                  className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                  placeholder="Invoice settlement for supplier"
                />
              </div>
            </div>

            <button className="w-full rounded-full bg-emerald-400 px-5 py-3 font-semibold text-slate-900 transition hover:bg-emerald-300">
              Create request
            </button>
          </form>
        </section>

        <section className="rounded-[32px] border border-white/10 bg-white/5 p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-white">Recent transfers</h2>
              <p className="text-sm text-zinc-400">
                Each transfer is rate-locked, scored, and tracked through escrow.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-4">
            {transactions.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-white/10 bg-[#09111e] p-8 text-center">
                <AlertTriangle className="mx-auto h-6 w-6 text-zinc-500" />
                <p className="mt-3 text-sm text-zinc-300">No transfers yet. Create your first request to see the workflow.</p>
              </div>
            ) : (
              transactions.map((transaction) => (
                <Link
                  key={transaction.id}
                  href={`/transactions/${transaction.id}`}
                  className="block rounded-3xl border border-white/10 bg-[#09111e] p-5 transition hover:border-emerald-300/30 hover:bg-white/8"
                >
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-sm text-zinc-400">
                        {transaction.sourceCurrency} to {transaction.targetCurrency}
                      </p>
                      <p className="mt-1 text-xl font-semibold text-white">
                        {formatMoney(transaction.sourceAmountMinor, transaction.sourceCurrency)}
                      </p>
                      <p className="mt-1 text-sm text-zinc-400">
                        Quote output: {formatMoney(transaction.quotedAmountMinor, transaction.targetCurrency)}
                      </p>
                    </div>
                    <div className="flex flex-col gap-2 md:items-end">
                      <StatusBadge value={transaction.status} />
                      <StatusBadge value={transaction.riskLevel} />
                      <p className="text-xs text-zinc-500">
                        {formatDistanceToNow(transaction.createdAt, { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
