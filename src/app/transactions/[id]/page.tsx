import { EscrowStatus } from "@prisma/client";
import { format } from "date-fns";
import { redirect } from "next/navigation";

import { raiseDisputeAction } from "@/app/actions";
import { StatusBadge } from "@/components/status-badge";
import { requireUser } from "@/lib/auth";
import { compactId } from "@/lib/utils";
import { formatMoney } from "@/lib/money";
import { prisma } from "@/lib/prisma";

type Props = {
  params: Promise<{ id: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
};

const disputableStatuses = new Set<EscrowStatus>([EscrowStatus.FUNDS_SECURED, EscrowStatus.IN_ESCROW]);

export default async function TransactionDetailsPage({ params, searchParams }: Props) {
  const { id } = await params;
  const user = await requireUser();
  const query = (await searchParams) ?? {};
  const message = typeof query.message === "string" ? query.message : "";

  const transaction = await prisma.escrowTransaction.findUnique({
    where: { id },
    include: {
      user: true,
      quote: true,
      fraudCheck: true,
      auditEvents: {
        orderBy: { createdAt: "desc" },
        take: 10,
      },
    },
  });

  if (!transaction) {
    redirect("/dashboard?error=Transfer not found.");
  }

  if (user.role !== "ADMIN" && transaction.userId !== user.id) {
    redirect("/dashboard");
  }

  const riskReasons = Array.isArray(transaction.riskReasons) ? transaction.riskReasons : [];

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-200">
            Transfer details
          </p>
          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">
            {transaction.sourceCurrency} to {transaction.targetCurrency}
          </h1>
          <p className="mt-3 text-sm text-zinc-400">
            Transfer ID {compactId(transaction.id)} • Created {format(transaction.createdAt, "PPP p")}
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <StatusBadge value={transaction.status} />
          <StatusBadge value={transaction.riskLevel} />
        </div>
      </div>

      {message ? (
        <div className="mt-8 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100">
          {message}
        </div>
      ) : null}

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="space-y-6">
          <div className="rounded-[32px] border border-white/10 bg-white/5 p-6">
            <h2 className="text-xl font-semibold text-white">Commercial summary</h2>
            <div className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl bg-[#09111e] p-5">
                <p className="text-sm text-zinc-400">Source amount</p>
                <p className="mt-2 text-2xl font-semibold text-white">
                  {formatMoney(transaction.sourceAmountMinor, transaction.sourceCurrency)}
                </p>
              </div>
              <div className="rounded-3xl bg-[#09111e] p-5">
                <p className="text-sm text-zinc-400">Target payout</p>
                <p className="mt-2 text-2xl font-semibold text-white">
                  {formatMoney(transaction.quotedAmountMinor, transaction.targetCurrency)}
                </p>
              </div>
              <div className="rounded-3xl bg-[#09111e] p-5">
                <p className="text-sm text-zinc-400">Quoted rate</p>
                <p className="mt-2 text-2xl font-semibold text-white">{transaction.rate.toFixed(4)}</p>
              </div>
              <div className="rounded-3xl bg-[#09111e] p-5">
                <p className="text-sm text-zinc-400">MyMoni fee</p>
                <p className="mt-2 text-2xl font-semibold text-white">
                  {formatMoney(transaction.feeAmountMinor, transaction.sourceCurrency)}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[32px] border border-white/10 bg-white/5 p-6">
            <h2 className="text-xl font-semibold text-white">Recipient and settlement</h2>
            <dl className="mt-6 grid gap-4 md:grid-cols-2">
              <div className="rounded-3xl bg-[#09111e] p-5">
                <dt className="text-sm text-zinc-400">Recipient</dt>
                <dd className="mt-2 text-base text-white">{transaction.recipientName}</dd>
              </div>
              <div className="rounded-3xl bg-[#09111e] p-5">
                <dt className="text-sm text-zinc-400">Recipient country</dt>
                <dd className="mt-2 text-base text-white">{transaction.recipientCountry}</dd>
              </div>
              <div className="rounded-3xl bg-[#09111e] p-5">
                <dt className="text-sm text-zinc-400">Funding method</dt>
                <dd className="mt-2 text-base text-white">{transaction.fundingMethod}</dd>
              </div>
              <div className="rounded-3xl bg-[#09111e] p-5">
                <dt className="text-sm text-zinc-400">Payout method</dt>
                <dd className="mt-2 text-base text-white">{transaction.payoutMethod}</dd>
              </div>
              <div className="rounded-3xl bg-[#09111e] p-5 md:col-span-2">
                <dt className="text-sm text-zinc-400">Purpose</dt>
                <dd className="mt-2 text-base text-white">{transaction.purpose}</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="space-y-6">
          <div className="rounded-[32px] border border-white/10 bg-white/5 p-6">
            <h2 className="text-xl font-semibold text-white">Risk review</h2>
            <div className="mt-4 flex items-center gap-3">
              <StatusBadge value={transaction.riskLevel} />
              <p className="text-sm text-zinc-300">Score {transaction.riskScore}/100</p>
            </div>
            <div className="mt-5 space-y-3">
              {riskReasons.length > 0 ? (
                riskReasons.map((reason) => (
                  <div key={String(reason)} className="rounded-2xl bg-[#09111e] px-4 py-3 text-sm text-zinc-300">
                    {String(reason)}
                  </div>
                ))
              ) : (
                <div className="rounded-2xl bg-[#09111e] px-4 py-3 text-sm text-zinc-300">
                  No risk reasons recorded.
                </div>
              )}
            </div>
            <div className="mt-5 rounded-2xl border border-white/10 bg-[#09111e] p-4 text-sm text-zinc-300">
              Fraud provider: {transaction.fraudProvider ?? "mock"} • Ref {compactId(transaction.fraudReference ?? "n/a")}
            </div>
          </div>

          <div className="rounded-[32px] border border-white/10 bg-white/5 p-6">
            <h2 className="text-xl font-semibold text-white">Escrow state</h2>
            <div className="mt-4 rounded-3xl bg-[#09111e] p-5 text-sm leading-7 text-zinc-300">
              <p>Escrow provider: {transaction.escrowProvider ?? "Not assigned yet"}</p>
              <p>Escrow reference: {transaction.escrowReference ?? "Awaiting provisioning"}</p>
              {transaction.disputeReason ? <p>Dispute reason: {transaction.disputeReason}</p> : null}
            </div>

            {user.role !== "ADMIN" && disputableStatuses.has(transaction.status) ? (
              <form action={raiseDisputeAction} className="mt-5 space-y-4">
                <input type="hidden" name="transactionId" value={transaction.id} />
                <label className="block text-sm text-zinc-300">
                  Raise a dispute
                  <textarea
                    name="disputeReason"
                    rows={4}
                    className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-white outline-none"
                    placeholder="Explain the issue so operations can hold release."
                  />
                </label>
                <button className="rounded-full border border-rose-300/30 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-100 transition hover:bg-rose-500/20">
                  Hold release and dispute
                </button>
              </form>
            ) : null}
          </div>

          <div className="rounded-[32px] border border-white/10 bg-white/5 p-6">
            <h2 className="text-xl font-semibold text-white">Audit trail</h2>
            <div className="mt-5 space-y-3">
              {transaction.auditEvents.map((event) => (
                <div key={event.id} className="rounded-2xl bg-[#09111e] px-4 py-3">
                  <p className="text-sm font-medium text-white">{event.action}</p>
                  <p className="mt-1 text-xs text-zinc-500">{format(event.createdAt, "PPP p")}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
