import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  BellRing,
  CheckCircle2,
  Globe2,
  Landmark,
  Radar,
  ShieldAlert,
  Workflow,
} from "lucide-react";

import { MetricCard } from "@/components/metric-card";

const featureCards = [
  {
    title: "Escrow lifecycle control",
    description:
      "Hold funds in a protected state until compliance, funding confirmation, and release conditions are satisfied.",
    icon: Workflow,
  },
  {
    title: "Fraud scoring and review",
    description:
      "Every transaction receives a risk score, reasons, and a queueable decision for manual operations review.",
    icon: ShieldAlert,
  },
  {
    title: "Live or mock FX quotes",
    description:
      "Run the app instantly with fallback pricing or connect CurrencyAPI / Open Exchange Rates for live quotes.",
    icon: Globe2,
  },
  {
    title: "Provider-ready notifications",
    description:
      "Operational and customer emails are logged out of the box and can be sent through Resend in production.",
    icon: BellRing,
  },
];

const integrations = [
  {
    category: "Identity and AML",
    choice: "Persona or Sumsub",
    reason:
      "Research favors Persona for developer-friendly customization and Sumsub for combined KYC/AML flows across multiple regions.",
  },
  {
    category: "FX pricing",
    choice: "CurrencyAPI or Open Exchange Rates",
    reason:
      "Both support commercial usage and fit MVP quote generation, with MyMoni falling back to internal pricing in mock mode.",
  },
  {
    category: "Fraud controls",
    choice: "SEON or Sift",
    reason:
      "These providers are commonly used for marketplace and fintech abuse detection, while the app ships with an internal heuristic engine.",
  },
  {
    category: "Notifications",
    choice: "Resend",
    reason:
      "Simple transactional email API for onboarding, transfer alerts, and escalation messaging.",
  },
];

const launchTracks = [
  "Customer onboarding with email/password auth and KYC checkpoint",
  "Escrow-backed transfer request creation with rate quote and fee preview",
  "Operations dashboard for review, funding, escrow activation, release, and disputes",
  "Webhook endpoints for KYC, fraud, escrow, and pricing provider workflows",
  "Docs covering architecture, provider choices, compliance, and go-to-market positioning",
];

export default function HomePage() {
  return (
    <div>
      <section className="mx-auto max-w-7xl px-6 pb-16 pt-14 md:pb-24 md:pt-20">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-100">
              <BadgeCheck className="h-4 w-4" />
              MyMoni MVP: exchange, escrow, fraud controls, and launch docs
            </div>
            <h1 className="max-w-4xl text-5xl font-semibold tracking-tight text-white md:text-6xl">
              Currency exchange with built-in escrow trust and fraud operations.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-zinc-300">
              MyMoni is a web app for customers who need trusted cross-currency transfers.
              It combines quote generation, escrow lifecycle controls, KYC gating, fraud
              scoring, and admin review workflows in one deployable product.
            </p>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-emerald-400 px-6 py-3 font-semibold text-slate-900 transition hover:bg-emerald-300"
              >
                Launch MyMoni
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-full border border-white/10 px-6 py-3 font-semibold text-white transition hover:bg-white/5"
              >
                Open demo accounts
              </Link>
            </div>

            <div className="mt-10 grid gap-4 sm:grid-cols-3">
              <MetricCard
                label="Escrow release gates"
                value="4"
                helper="Review, funding, escrow, release"
                icon={<Workflow className="h-5 w-5 text-emerald-200" />}
              />
              <MetricCard
                label="Integrated trust rails"
                value="5"
                helper="KYC, AML, pricing, escrow, notifications"
                icon={<Radar className="h-5 w-5 text-sky-200" />}
              />
              <MetricCard
                label="Operational views"
                value="2"
                helper="Customer dashboard and admin console"
                icon={<Landmark className="h-5 w-5 text-indigo-200" />}
              />
            </div>
          </div>

          <div className="rounded-[32px] border border-white/10 bg-white/6 p-6 shadow-2xl shadow-cyan-900/10">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-200">
              Why this MVP is commercially useful
            </p>
            <div className="mt-6 space-y-5">
              {launchTracks.map((item) => (
                <div key={item} className="flex gap-3 rounded-2xl bg-white/5 p-4">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-200" />
                  <p className="text-sm leading-6 text-zinc-300">{item}</p>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-2xl border border-amber-300/15 bg-amber-300/10 p-4 text-sm text-amber-50">
              Production note: operating a real FX / remittance business typically requires
              Money Services Business registration, money transmitter licensing, sanctions
              screening, and formal AML controls in each operating jurisdiction.
            </div>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-7xl px-6 py-16">
        <div className="mb-10 max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-200">
            Product capabilities
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">
            Built for trust-first foreign exchange operations
          </h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {featureCards.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-[28px] border border-white/10 bg-white/5 p-6"
              >
                <div className="mb-4 inline-flex rounded-2xl bg-emerald-400/12 p-3 text-emerald-200 ring-1 ring-emerald-300/20">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-semibold text-white">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-zinc-300">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="integrations" className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-200">
              Research-backed integrations
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">
              Providers selected for an MVP that can evolve into a regulated product
            </h2>
            <p className="mt-4 text-base leading-8 text-zinc-300">
              The codebase ships in mock mode so the app works immediately, but the
              integration surfaces are already aligned with providers commonly used for
              identity, rates, fraud, and messaging.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {integrations.map((item) => (
              <div key={item.category} className="rounded-3xl border border-white/10 bg-white/5 p-5">
                <p className="text-sm text-zinc-400">{item.category}</p>
                <h3 className="mt-2 text-xl font-semibold text-white">{item.choice}</h3>
                <p className="mt-3 text-sm leading-7 text-zinc-300">{item.reason}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="launch" className="mx-auto max-w-7xl px-6 py-16">
        <div className="rounded-[36px] border border-white/10 bg-white/5 p-8 md:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-emerald-200">
            Go-to-market foundation
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-white">
            MyMoni is packaged with launch-ready positioning and operating guidance
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="rounded-3xl bg-[#0c182b] p-5">
              <p className="text-lg font-semibold text-white">Customer promise</p>
              <p className="mt-3 text-sm leading-7 text-zinc-300">
                Fast quote turnaround, transparent fees, and escrow-backed releases that
                protect both sides of the transfer.
              </p>
            </div>
            <div className="rounded-3xl bg-[#0c182b] p-5">
              <p className="text-lg font-semibold text-white">Operations promise</p>
              <p className="mt-3 text-sm leading-7 text-zinc-300">
                Review queues, dispute escalation, audit trails, and provider webhook
                endpoints for future automation.
              </p>
            </div>
            <div className="rounded-3xl bg-[#0c182b] p-5">
              <p className="text-lg font-semibold text-white">Compliance promise</p>
              <p className="mt-3 text-sm leading-7 text-zinc-300">
                The repository includes licensing and AML considerations so the MVP is
                grounded in real-world fintech constraints.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
