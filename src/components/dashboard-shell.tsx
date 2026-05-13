"use client";

import { formatDistanceToNow } from "date-fns";
import {
  AlertTriangle,
  ArrowLeft,
  BriefcaseBusiness,
  ClipboardList,
  Coins,
  RefreshCcw,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { Badge, Card, StatCard } from "@/components/ui";
import { BENEFICIARY_COUNTRIES, PAYOUT_METHODS, RELEASE_CONDITIONS, SUPPORTED_CORRIDORS } from "@/lib/config";
import type { DashboardPayload } from "@/lib/types";
import { formatCurrency, scoreToSeverity } from "@/lib/utils";

type QuotePreview = {
  destinationAmount: number;
  fxRate: number;
  feeAmount: number;
  expiresAt: string;
  providerName: string;
};

type DealForm = {
  customerName: string;
  customerEmail: string;
  sourceCurrency: string;
  destinationCurrency: string;
  sourceAmount: number;
  beneficiaryName: string;
  beneficiaryCountry: string;
  payoutMethod: string;
  purpose: string;
  releaseCondition: string;
};

const defaultCorridor = SUPPORTED_CORRIDORS[0];

const defaultForm: DealForm = {
  customerName: "Amina Yusuf",
  customerEmail: "amina@lagosprocure.com",
  sourceCurrency: defaultCorridor.from,
  destinationCurrency: defaultCorridor.to,
  sourceAmount: 3500,
  beneficiaryName: "Prime Agro Supplies",
  beneficiaryCountry: "Nigeria",
  payoutMethod: PAYOUT_METHODS[0],
  purpose: "Escrow-backed supplier payment for approved invoice 4458.",
  releaseCondition: RELEASE_CONDITIONS[1],
};

function toneForStatus(status: string): "neutral" | "success" | "warning" | "danger" {
  if (["CLEARED", "READY_FOR_ESCROW", "RELEASED", "FUNDED", "IN_ESCROW"].includes(status)) {
    return "success";
  }

  if (["PENDING_REVIEW", "PENDING", "WATCH", "ELEVATED"].includes(status)) {
    return "warning";
  }

  if (["FLAGGED", "DISPUTED", "CANCELLED", "CRITICAL"].includes(status)) {
    return "danger";
  }

  return "neutral";
}

export function DashboardShell({ initialData }: { initialData: DashboardPayload }) {
  const router = useRouter();
  const [form, setForm] = useState<DealForm>(defaultForm);
  const [quotePreview, setQuotePreview] = useState<QuotePreview | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recentEvents = useMemo(
    () =>
      initialData.deals
        .flatMap((deal) =>
          deal.events.map((event) => ({
            ...event,
            dealId: deal.id,
            customerName: deal.customerName,
          })),
        )
        .sort((left, right) => right.createdAt.localeCompare(left.createdAt))
        .slice(0, 6),
    [initialData.deals],
  );

  async function previewQuote() {
    setQuoteLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.customerName,
          customerEmail: form.customerEmail,
          sourceCurrency: form.sourceCurrency,
          destinationCurrency: form.destinationCurrency,
          sourceAmount: Number(form.sourceAmount),
        }),
      });

      const payload = (await response.json()) as QuotePreview | { error?: string };

      if (!response.ok) {
        throw new Error(
          "error" in payload ? payload.error ?? "Unable to generate a quote." : "Unable to generate a quote.",
        );
      }

      setQuotePreview(payload as QuotePreview);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to generate a quote.",
      );
    } finally {
      setQuoteLoading(false);
    }
  }

  async function createDeal() {
    setSubmitLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/deals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          sourceAmount: Number(form.sourceAmount),
        }),
      });

      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to create deal.");
      }

      setQuotePreview(null);
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Unable to create deal.",
      );
    } finally {
      setSubmitLoading(false);
    }
  }

  return (
    <main className="container-shell space-y-8 py-10">
      <div className="flex flex-col gap-4 border-b border-white/10 pb-8 md:flex-row md:items-end md:justify-between">
        <div className="space-y-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to marketing site
          </Link>
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-cyan-300">
              MyMoni workspace
            </p>
            <h1 className="text-4xl font-semibold tracking-tight text-white">
              Exchange orchestration and escrow control center
            </h1>
          </div>
          <p className="max-w-3xl text-slate-300">
            Create a new quote, open a protected exchange deal, and let the risk
            engine route sensitive transactions to manual review before release.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Badge tone="success">Database-backed demo</Badge>
          <Badge tone="warning">Live-provider ready</Badge>
          <Badge>Manual review workflow</Badge>
        </div>
      </div>

      <section className="grid gap-4 lg:grid-cols-4">
        <StatCard
          label="Deals tracked"
          value={String(initialData.metrics.totalDeals)}
          helper="All exchange and escrow requests"
          icon={<ClipboardList className="h-5 w-5" />}
        />
        <StatCard
          label="Active escrows"
          value={String(initialData.metrics.activeEscrows)}
          helper="Ready, funded, or in-escrow transactions"
          icon={<Wallet className="h-5 w-5" />}
        />
        <StatCard
          label="Manual reviews"
          value={String(initialData.metrics.manualReviews)}
          helper="Deals waiting on compliance or sanctions decisions"
          icon={<ShieldAlert className="h-5 w-5" />}
        />
        <StatCard
          label="Protected volume"
          value={formatCurrency(initialData.metrics.volumeUsd, "USD")}
          helper="Total source volume represented in the workspace"
          icon={<Coins className="h-5 w-5" />}
        />
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-cyan-300">
                Create a protected exchange
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white">
                Quote and open a new escrow-backed deal
              </h2>
            </div>
            <button
              type="button"
              onClick={() => {
                setForm(defaultForm);
                setQuotePreview(null);
              }}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm text-slate-300 transition hover:bg-white/10"
            >
              <RefreshCcw className="h-4 w-4" />
              Reset
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm text-slate-300">Customer name</span>
              <input
                value={form.customerName}
                onChange={(event) =>
                  setForm((current) => ({ ...current, customerName: event.target.value }))
                }
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none ring-0 transition placeholder:text-slate-500 focus:border-cyan-400/50"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm text-slate-300">Customer email</span>
              <input
                value={form.customerEmail}
                onChange={(event) =>
                  setForm((current) => ({ ...current, customerEmail: event.target.value }))
                }
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm text-slate-300">Source currency</span>
              <select
                value={form.sourceCurrency}
                onChange={(event) => {
                  const corridor =
                    SUPPORTED_CORRIDORS.find(
                      (item) => item.from === event.target.value,
                    ) ?? SUPPORTED_CORRIDORS[0];
                  setForm((current) => ({
                    ...current,
                    sourceCurrency: corridor.from,
                    destinationCurrency: corridor.to,
                  }));
                }}
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400/50"
              >
                {SUPPORTED_CORRIDORS.map((corridor) => (
                  <option key={`${corridor.from}-${corridor.to}`} value={corridor.from}>
                    {corridor.from}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm text-slate-300">Destination currency</span>
              <select
                value={form.destinationCurrency}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    destinationCurrency: event.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400/50"
              >
                {[...new Set(SUPPORTED_CORRIDORS.map((corridor) => corridor.to))].map(
                  (currency) => (
                    <option key={currency} value={currency}>
                      {currency}
                    </option>
                  ),
                )}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm text-slate-300">Source amount</span>
              <input
                type="number"
                min="1"
                value={form.sourceAmount}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    sourceAmount: Number(event.target.value),
                  }))
                }
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm text-slate-300">Beneficiary name</span>
              <input
                value={form.beneficiaryName}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    beneficiaryName: event.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm text-slate-300">Beneficiary country</span>
              <select
                value={form.beneficiaryCountry}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    beneficiaryCountry: event.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400/50"
              >
                {BENEFICIARY_COUNTRIES.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm text-slate-300">Payout method</span>
              <select
                value={form.payoutMethod}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    payoutMethod: event.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400/50"
              >
                {PAYOUT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="space-y-2">
            <span className="text-sm text-slate-300">Purpose of transfer</span>
            <textarea
              rows={3}
              value={form.purpose}
              onChange={(event) =>
                setForm((current) => ({ ...current, purpose: event.target.value }))
              }
              className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition placeholder:text-slate-500 focus:border-cyan-400/50"
            />
          </label>

          <label className="space-y-2">
            <span className="text-sm text-slate-300">Escrow release condition</span>
            <select
              value={form.releaseCondition}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  releaseCondition: event.target.value,
                }))
              }
              className="w-full rounded-2xl border border-white/10 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400/50"
            >
              {RELEASE_CONDITIONS.map((condition) => (
                <option key={condition} value={condition}>
                  {condition}
                </option>
              ))}
            </select>
          </label>

          {error ? (
            <div className="rounded-2xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
              {error}
            </div>
          ) : null}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={previewQuote}
              disabled={quoteLoading}
              className="rounded-full bg-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-cyan-300 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {quoteLoading ? "Calculating..." : "Preview quote"}
            </button>
            <button
              type="button"
              onClick={createDeal}
              disabled={submitLoading}
              className="rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitLoading ? "Creating deal..." : "Open escrow deal"}
            </button>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="space-y-4">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-cyan-300">
                Quote preview
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white">
                Indicative payout and fees
              </h2>
            </div>

            {quotePreview ? (
              <div className="space-y-4">
                <div className="rounded-3xl border border-cyan-400/20 bg-cyan-400/10 p-5">
                  <p className="text-sm text-cyan-100">Beneficiary receives</p>
                  <p className="mt-2 text-4xl font-semibold text-white">
                    {formatCurrency(
                      quotePreview.destinationAmount,
                      form.destinationCurrency,
                    )}
                  </p>
                </div>
                <div className="grid gap-3">
                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                    <span className="text-sm text-slate-400">FX rate</span>
                    <span className="font-semibold text-white">{quotePreview.fxRate}</span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                    <span className="text-sm text-slate-400">Fee</span>
                    <span className="font-semibold text-white">
                      {formatCurrency(quotePreview.feeAmount, form.sourceCurrency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                    <span className="text-sm text-slate-400">Quote provider</span>
                    <span className="font-semibold text-white">
                      {quotePreview.providerName}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-slate-400">
                  Expires{" "}
                  {formatDistanceToNow(new Date(quotePreview.expiresAt), {
                    addSuffix: true,
                  })}
                  .
                </p>
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-white/10 bg-white/5 p-5 text-sm leading-7 text-slate-400">
                Generate a quote to inspect payout value, fees, and live/mock provider
                routing before you open the escrow deal.
              </div>
            )}
          </Card>

          <Card className="space-y-4">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-cyan-300">
                Risk queue
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white">
                Manual review alerts
              </h2>
            </div>

            <div className="space-y-3">
              {initialData.alerts.length ? (
                initialData.alerts.map((alert) => (
                  <div
                    key={alert.id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="font-semibold text-white">{alert.customerName}</p>
                        <p className="text-sm text-slate-400">
                          Risk {alert.score}/100 - {alert.severity}
                        </p>
                      </div>
                      <Badge tone={toneForStatus(alert.severity.toUpperCase())}>
                        {alert.severity}
                      </Badge>
                    </div>
                    <ul className="mt-3 space-y-2 text-sm text-slate-300">
                      {alert.reasons.map((reason) => (
                        <li key={reason} className="flex gap-2">
                          <AlertTriangle className="mt-0.5 h-4 w-4 text-amber-300" />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              ) : (
                <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-400">
                  No elevated alerts right now.
                </div>
              )}
            </div>
          </Card>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1fr_0.92fr]">
        <Card className="space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-cyan-300">
                Deal pipeline
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white">
                Recent exchange and escrow deals
              </h2>
            </div>
            <Badge>{initialData.deals.length} listed</Badge>
          </div>

          <div className="space-y-4">
            {initialData.deals.map((deal) => (
              <div
                key={deal.id}
                className="rounded-3xl border border-white/10 bg-white/5 p-5"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-xl font-semibold text-white">
                        {deal.customerName}
                      </h3>
                      <Badge tone={toneForStatus(deal.tradeStatus)}>{deal.tradeStatus}</Badge>
                      <Badge tone={toneForStatus(deal.kycStatus)}>KYC {deal.kycStatus}</Badge>
                      <Badge tone={toneForStatus(deal.sanctionsStatus)}>
                        Sanctions {deal.sanctionsStatus}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-400">
                      {deal.sourceCurrency} → {deal.destinationCurrency} ·{" "}
                      {formatCurrency(deal.sourceAmount, deal.sourceCurrency)} source ·{" "}
                      {formatCurrency(deal.destinationAmount, deal.destinationCurrency)} payout
                    </p>
                    <div className="grid gap-2 text-sm text-slate-300 md:grid-cols-2">
                      <p>Beneficiary: {deal.beneficiaryName}</p>
                      <p>Country: {deal.beneficiaryCountry}</p>
                      <p>Payout: {deal.payoutMethod}</p>
                      <p>Release: {deal.releaseCondition}</p>
                    </div>
                    <p className="text-sm leading-7 text-slate-300">{deal.purpose}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-3">
                    <p className="text-sm text-slate-400">Risk score</p>
                    <p className="mt-2 text-3xl font-semibold text-white">
                      {deal.riskScore}
                    </p>
                    <p className="text-sm text-slate-400">
                      {scoreToSeverity(deal.riskScore)} severity
                    </p>
                  </div>
                </div>
                <div className="mt-4 grid gap-3 md:grid-cols-2">
                  {deal.riskReasons.map((reason) => (
                    <div
                      key={reason}
                      className="rounded-2xl border border-white/10 bg-slate-950/50 px-4 py-3 text-sm text-slate-300"
                    >
                      {reason}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="space-y-5">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-cyan-300">
                Event trail
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white">
                Latest operational activity
              </h2>
            </div>
            <div className="space-y-4">
              {recentEvents.map((event) => (
                <div key={event.id} className="flex gap-3">
                  <div className="mt-1 rounded-full bg-cyan-400/10 p-2 text-cyan-300">
                    <BriefcaseBusiness className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-medium text-white">{event.description}</p>
                    <p className="text-sm text-slate-400">
                      {event.customerName} · {event.actor} ·{" "}
                      {formatDistanceToNow(new Date(event.createdAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-5">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-cyan-300">
                Recent quotes
              </p>
              <h2 className="mt-2 text-2xl font-semibold text-white">
                Reserved FX requests
              </h2>
            </div>
            <div className="space-y-3">
              {initialData.quotes.map((quote) => (
                <div
                  key={quote.id}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-semibold text-white">{quote.customerName}</p>
                      <p className="text-sm text-slate-400">
                        {quote.sourceCurrency} → {quote.destinationCurrency}
                      </p>
                    </div>
                    <Badge>
                      {formatDistanceToNow(new Date(quote.expiresAt), { addSuffix: true })}
                    </Badge>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-slate-400">Source</span>
                    <span className="font-medium text-white">
                      {formatCurrency(quote.sourceAmount, quote.sourceCurrency)}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-slate-400">Payout</span>
                    <span className="font-medium text-white">
                      {formatCurrency(
                        quote.destinationAmount,
                        quote.destinationCurrency,
                      )}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-slate-400">Fee</span>
                    <span className="font-medium text-white">
                      {formatCurrency(quote.feeAmount, quote.sourceCurrency)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </section>
    </main>
  );
}
