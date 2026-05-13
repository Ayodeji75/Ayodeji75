import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  BellRing,
  Globe2,
  Landmark,
  ShieldCheck,
  Workflow,
} from "lucide-react";

import { Badge, ButtonLink, Card, SectionTitle } from "@/components/ui";
import { APP_NAME, APP_TAGLINE, PROVIDER_CONFIG, SUPPORTED_CORRIDORS } from "@/lib/config";

const featureCards = [
  {
    icon: <Workflow className="h-6 w-6" />,
    title: "Escrow-first settlement",
    body: "Every transaction moves through defined release rules, approval states, and event-level audit logs before payout.",
  },
  {
    icon: <ShieldCheck className="h-6 w-6" />,
    title: "Fraud-aware controls",
    body: "Risk scoring, sanctions checkpoints, KYC states, and manual review queues reduce exposure before funds are released.",
  },
  {
    icon: <Globe2 className="h-6 w-6" />,
    title: "Cross-border corridors",
    body: "Quote USD, GBP, and EUR corridors into Africa-focused payout markets with provider adapters ready for live FX APIs.",
  },
  {
    icon: <BellRing className="h-6 w-6" />,
    title: "Operator-ready workflows",
    body: "Ops teams can track alerts, review deal timelines, and push deals from review to escrow without leaving the dashboard.",
  },
];

const goToMarket = [
  "Merchant imports and supplier settlements",
  "Freelancer and agency milestone releases",
  "B2B marketplace escrow for high-trust payouts",
  "Cross-border invoice collection and controlled payout",
];

export default function HomePage() {
  return (
    <main className="pb-20">
      <section className="border-b border-white/10">
        <div className="container-shell py-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-lg font-semibold tracking-tight text-white">{APP_NAME}</p>
              <p className="text-sm text-slate-400">{APP_TAGLINE}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Badge>Escrow-native MVP</Badge>
              <Badge>Compliance orchestration</Badge>
              <Badge>Provider adapters included</Badge>
            </div>
          </div>
        </div>
      </section>

      <section className="container-shell grid gap-10 py-20 md:grid-cols-[1.2fr_0.8fr] md:items-center">
        <div className="space-y-7">
          <Badge tone="success">Built for safer cross-border exchange</Badge>
          <h1 className="max-w-4xl text-5xl font-semibold tracking-tight text-white md:text-7xl">
            Launch {APP_NAME} as a modern currency exchange platform with escrow and
            embedded fraud controls.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-slate-300">
            This MVP positions {APP_NAME} as the orchestration layer for quote
            management, KYC/sanctions screening, escrow release workflows, and
            operations visibility. It is designed to connect to licensed payment,
            custody, and compliance providers rather than hold funds directly.
          </p>
          <div className="flex flex-wrap gap-4">
            <ButtonLink href="/dashboard">Open the product dashboard</ButtonLink>
            <ButtonLink href="#architecture" variant="secondary">
              Review the launch architecture
            </ButtonLink>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {[
              { label: "FX corridors", value: "6" },
              { label: "Provider categories", value: "5" },
              { label: "Manual-review controls", value: "4" },
            ].map((item) => (
              <Card key={item.label} className="space-y-2 p-5">
                <p className="text-sm text-slate-400">{item.label}</p>
                <p className="text-3xl font-semibold text-white">{item.value}</p>
              </Card>
            ))}
          </div>
        </div>

        <Card className="overflow-hidden p-0">
          <div className="border-b border-white/10 bg-gradient-to-br from-cyan-400/15 via-slate-900 to-slate-950 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-cyan-300">
                  MVP operating model
                </p>
                <h2 className="mt-2 text-2xl font-semibold text-white">
                  Stay out of direct custody
                </h2>
              </div>
              <ShieldCheck className="h-10 w-10 text-cyan-300" />
            </div>
          </div>
          <div className="space-y-4 p-6 text-sm leading-7 text-slate-300">
            <p>
              The product flow is intentionally structured so MyMoni becomes the
              customer experience and controls layer while licensed partners handle
              safeguarding, treasury movement, KYC evidence collection, and
              sanctions screening.
            </p>
            <div className="grid gap-3">
              {Object.entries(PROVIDER_CONFIG).map(([key, value]) => (
                <div
                  key={key}
                  className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                >
                  <span className="capitalize text-slate-400">{key}</span>
                  <span className="font-medium text-white">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </section>

      <section className="container-shell space-y-10 py-16">
        <SectionTitle
          eyebrow="Why MyMoni"
          title="An MVP focused on trust, release control, and operator speed"
          description="The application combines a polished go-to-market website with a real product workspace that can create quotes, open escrow deals, score risk, and produce an auditable event trail."
        />
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {featureCards.map((feature) => (
            <Card key={feature.title} className="space-y-4">
              <div className="inline-flex rounded-2xl bg-cyan-400/10 p-3 text-cyan-300">
                {feature.icon}
              </div>
              <h3 className="text-xl font-semibold text-white">{feature.title}</h3>
              <p className="text-sm leading-7 text-slate-300">{feature.body}</p>
            </Card>
          ))}
        </div>
      </section>

      <section id="architecture" className="container-shell py-16">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <SectionTitle
            eyebrow="Launch architecture"
            title="Designed for a real fintech MVP, not a static pitch deck"
            description="MyMoni ships with production-style layers: product frontend, API routes, a database-backed workflow engine, and adapters for live service providers."
          />
          <div className="grid gap-4">
            {[
              {
                icon: <Landmark className="h-5 w-5" />,
                title: "Licensed money movement",
                body: "Escrow and funds movement should plug into a licensed sponsor bank, treasury platform, or regulated marketplace payouts provider.",
              },
              {
                icon: <BadgeCheck className="h-5 w-5" />,
                title: "Progressive compliance",
                body: "Onboarding, transaction-level sanctions checks, and re-screening hooks are represented as first-class workflow states.",
              },
              {
                icon: <Banknote className="h-5 w-5" />,
                title: "FX quoting and fees",
                body: "The app supports live quote adapters with mock fallback so teams can demo now and switch to a partner API later.",
              },
            ].map((item) => (
              <Card key={item.title} className="flex gap-4">
                <div className="mt-1 text-cyan-300">{item.icon}</div>
                <div>
                  <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">{item.body}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section className="container-shell grid gap-8 py-16 lg:grid-cols-[1fr_0.9fr]">
        <Card className="space-y-6">
          <SectionTitle
            eyebrow="Supported corridors"
            title="Day-one exchange lanes"
            description="These corridors are preconfigured in the product form and can be expanded as provider coverage grows."
          />
          <div className="grid gap-3 md:grid-cols-2">
            {SUPPORTED_CORRIDORS.map((corridor) => (
              <div
                key={`${corridor.from}-${corridor.to}`}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
              >
                <div>
                  <p className="font-semibold text-white">
                    {corridor.from} → {corridor.to}
                  </p>
                  <p className="text-sm text-slate-400">{corridor.label}</p>
                </div>
                <ArrowRight className="h-5 w-5 text-slate-500" />
              </div>
            ))}
          </div>
        </Card>

        <Card className="space-y-6">
          <SectionTitle
            eyebrow="Go-to-market"
            title="Who this MVP is ready to serve"
            description="The current product and messaging best fit trust-sensitive B2B or high-value consumer transactions where both parties want controlled release."
          />
          <div className="space-y-3">
            {goToMarket.map((item) => (
              <div
                key={item}
                className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-4"
              >
                <BadgeCheck className="mt-0.5 h-5 w-5 text-emerald-300" />
                <p className="text-sm leading-7 text-slate-300">{item}</p>
              </div>
            ))}
          </div>
        </Card>
      </section>

      <section className="container-shell py-16">
        <Card className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-2xl space-y-3">
            <p className="text-sm font-semibold uppercase tracking-[0.28em] text-cyan-300">
              Ready to demo
            </p>
            <h2 className="text-3xl font-semibold tracking-tight text-white">
              Use the dashboard to create a quote, open an escrow deal, and review the
              fraud controls in action.
            </h2>
            <p className="text-slate-300">
              The product ships with local seed data and environment-driven adapters
              for live providers, so it can serve both as a demo and as a foundation
              for deployment.
            </p>
          </div>
          <ButtonLink href="/dashboard">Launch MyMoni workspace</ButtonLink>
        </Card>
      </section>
    </main>
  );
}
