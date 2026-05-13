import { useMemo, useState } from "react";
import type React from "react";
import clsx from "clsx";
import {
  Activity,
  AlertTriangle,
  ArrowRightLeft,
  Banknote,
  BellRing,
  CheckCircle2,
  FileCheck2,
  Gauge,
  Globe2,
  Landmark,
  Lock,
  RadioTower,
  ShieldCheck,
  UserCheck,
  WalletCards,
} from "lucide-react";
import type { CurrencyCode, EscrowTransaction, ExchangeRequest, RiskLevel } from "./domain";
import { customers, escrowTransactions } from "./data/sample";
import { createEscrowTransaction, getEscrowProgress, getStatusLabel } from "./lib/escrow";
import { integrationChecklist, getLaunchReadinessScore } from "./lib/integrations";
import { currencyLabels, formatCurrency, formatPercent, getDemoRate } from "./lib/rates";

const currencies = Object.keys(currencyLabels) as CurrencyCode[];

function App() {
  const [customerId, setCustomerId] = useState(customers[0].id);
  const [sourceCurrency, setSourceCurrency] = useState<CurrencyCode>("GBP");
  const [targetCurrency, setTargetCurrency] = useState<CurrencyCode>("NGN");
  const [sourceAmount, setSourceAmount] = useState(850);
  const [recipientCountry, setRecipientCountry] = useState("NG");

  const liveTransaction = useMemo(() => {
    const sender = customers.find((customer) => customer.id === customerId) ?? customers[0];
    const request: ExchangeRequest = {
      id: "txn-live",
      sender,
      recipientName: "New recipient",
      recipientCountry,
      sourceCurrency,
      targetCurrency,
      sourceAmount,
      exchangeRate: getDemoRate(sourceCurrency, targetCurrency),
      feePercent: 0.0125,
      purpose: "Customer exchange",
      paymentMethod: "bank_transfer",
      velocity24h: sender.id === "cus-nora" ? 5 : 1,
      ipCountryMismatch: sender.country !== recipientCountry && recipientCountry !== "NG",
      createdAt: new Date().toISOString(),
    };

    return createEscrowTransaction(request);
  }, [customerId, recipientCountry, sourceAmount, sourceCurrency, targetCurrency]);

  const readinessScore = getLaunchReadinessScore(integrationChecklist);

  return (
    <main>
      <Hero />

      <section className="section shell dashboard-grid">
        <ExchangeBuilder
          transaction={liveTransaction}
          customerId={customerId}
          setCustomerId={setCustomerId}
          sourceCurrency={sourceCurrency}
          setSourceCurrency={setSourceCurrency}
          targetCurrency={targetCurrency}
          setTargetCurrency={setTargetCurrency}
          sourceAmount={sourceAmount}
          setSourceAmount={setSourceAmount}
          recipientCountry={recipientCountry}
          setRecipientCountry={setRecipientCountry}
        />
        <RiskPanel transaction={liveTransaction} />
      </section>

      <section className="section shell">
        <div className="section-heading">
          <p className="eyebrow">Escrow operations</p>
          <h2>Funds stay protected until every control clears.</h2>
          <p>
            MyMoni separates quote creation, funding, counterparty confirmation, compliance
            review, and release so suspicious transactions can be paused before value leaves escrow.
          </p>
        </div>
        <div className="transaction-grid">
          {escrowTransactions.map((transaction) => (
            <EscrowCard key={transaction.id} transaction={transaction} />
          ))}
        </div>
      </section>

      <section className="section shell launch-section">
        <div className="launch-card">
          <div>
            <p className="eyebrow">MVP launch stack</p>
            <h2>{readinessScore}% implementation-ready with sandbox-safe integrations.</h2>
            <p>
              The product runs locally with demo rates and deterministic fraud controls. Live launch
              requires credentials from regulated KYC, payment, notification, and escrow providers.
            </p>
          </div>
          <div className="readiness-meter">
            <span>{readinessScore}%</span>
            <small>Launch readiness</small>
          </div>
        </div>
        <div className="integration-grid">
          {integrationChecklist.map((item) => (
            <article key={item.name} className="integration-card">
              <div className="integration-icon">{getIntegrationIcon(item.category)}</div>
              <div>
                <div className="integration-title">
                  <h3>{item.name}</h3>
                  <span className={clsx("pill", item.status)}>{item.status.replaceAll("_", " ")}</span>
                </div>
                <p>{item.description}</p>
                <code>{item.envVars.join(" · ")}</code>
              </div>
            </article>
          ))}
        </div>
      </section>

      <ComplianceSection />
    </main>
  );
}

function Hero() {
  return (
    <header className="hero">
      <nav className="nav shell">
        <div className="brand">
          <span className="brand-mark">M</span>
          <span>MyMoni</span>
        </div>
        <div className="nav-links">
          <a href="#exchange">Exchange</a>
          <a href="#risk">Risk</a>
          <a href="#compliance">Compliance</a>
        </div>
        <button className="secondary-button">Request demo</button>
      </nav>

      <div className="hero-content shell">
        <div>
          <p className="eyebrow">Currency exchange with escrow-first trust</p>
          <h1>Exchange money safely while MyMoni screens, holds, and releases funds with control.</h1>
          <p className="hero-copy">
            MyMoni is an MVP-ready web app for cross-border currency exchange, fraud-risk scoring,
            KYC/AML orchestration, and escrow-backed settlement.
          </p>
          <div className="hero-actions">
            <a className="primary-button" href="#exchange">
              Build a quote <ArrowRightLeft size={18} />
            </a>
            <a className="ghost-button" href="#compliance">
              View controls <ShieldCheck size={18} />
            </a>
          </div>
        </div>

        <div className="hero-panel">
          <div className="hero-panel-header">
            <span>Live trust snapshot</span>
            <span className="live-dot">Live</span>
          </div>
          <Metric label="Escrow protected" value="$1.42M" icon={<Lock size={20} />} />
          <Metric label="Risk reviews automated" value="73%" icon={<Gauge size={20} />} />
          <Metric label="Average release path" value="4 steps" icon={<CheckCircle2 size={20} />} />
        </div>
      </div>
    </header>
  );
}

interface ExchangeBuilderProps {
  transaction: EscrowTransaction;
  customerId: string;
  setCustomerId: (value: string) => void;
  sourceCurrency: CurrencyCode;
  setSourceCurrency: (value: CurrencyCode) => void;
  targetCurrency: CurrencyCode;
  setTargetCurrency: (value: CurrencyCode) => void;
  sourceAmount: number;
  setSourceAmount: (value: number) => void;
  recipientCountry: string;
  setRecipientCountry: (value: string) => void;
}

function ExchangeBuilder({
  transaction,
  customerId,
  setCustomerId,
  sourceCurrency,
  setSourceCurrency,
  targetCurrency,
  setTargetCurrency,
  sourceAmount,
  setSourceAmount,
  recipientCountry,
  setRecipientCountry,
}: ExchangeBuilderProps) {
  return (
    <article id="exchange" className="card exchange-card">
      <div className="card-heading">
        <div>
          <p className="eyebrow">Exchange builder</p>
          <h2>Create a protected trade</h2>
        </div>
        <WalletCards className="card-icon" size={30} />
      </div>

      <div className="form-grid">
        <label>
          Customer profile
          <select value={customerId} onChange={(event) => setCustomerId(event.target.value)}>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.fullName} - {customer.kycStatus.replaceAll("_", " ")}
              </option>
            ))}
          </select>
        </label>

        <label>
          Amount to exchange
          <input
            min="1"
            type="number"
            value={sourceAmount}
            onChange={(event) => setSourceAmount(Number(event.target.value))}
          />
        </label>

        <label>
          From
          <select
            value={sourceCurrency}
            onChange={(event) => setSourceCurrency(event.target.value as CurrencyCode)}
          >
            {currencies.map((currency) => (
              <option key={currency} value={currency}>
                {currency} - {currencyLabels[currency]}
              </option>
            ))}
          </select>
        </label>

        <label>
          To
          <select
            value={targetCurrency}
            onChange={(event) => setTargetCurrency(event.target.value as CurrencyCode)}
          >
            {currencies.map((currency) => (
              <option key={currency} value={currency}>
                {currency} - {currencyLabels[currency]}
              </option>
            ))}
          </select>
        </label>

        <label>
          Recipient country
          <select value={recipientCountry} onChange={(event) => setRecipientCountry(event.target.value)}>
            <option value="NG">Nigeria</option>
            <option value="GH">Ghana</option>
            <option value="KE">Kenya</option>
            <option value="GB">United Kingdom</option>
            <option value="SY">Restricted corridor demo</option>
          </select>
        </label>
      </div>

      <div className="quote-result">
        <div>
          <span>Recipient receives</span>
          <strong>{formatCurrency(transaction.targetAmount, transaction.request.targetCurrency)}</strong>
        </div>
        <div>
          <span>MyMoni fee</span>
          <strong>{formatCurrency(transaction.feeAmount, transaction.request.sourceCurrency)}</strong>
        </div>
        <div>
          <span>Rate</span>
          <strong>
            1 {transaction.request.sourceCurrency} = {transaction.request.exchangeRate.toLocaleString()}{" "}
            {transaction.request.targetCurrency}
          </strong>
        </div>
      </div>
    </article>
  );
}

function RiskPanel({ transaction }: { transaction: EscrowTransaction }) {
  return (
    <article id="risk" className="card risk-card">
      <div className="card-heading">
        <div>
          <p className="eyebrow">Fraud risk engine</p>
          <h2>Decision: {transaction.risk.action.replaceAll("_", " ")}</h2>
        </div>
        <RiskBadge level={transaction.risk.level} />
      </div>

      <div className="score-row">
        <div className="score-ring">
          <span>{transaction.risk.score}</span>
          <small>/100</small>
        </div>
        <p>{transaction.risk.summary}</p>
      </div>

      <div className="risk-factors">
        {transaction.risk.factors.length === 0 ? (
          <div className="empty-state">
            <CheckCircle2 size={18} />
            No risk escalators detected.
          </div>
        ) : (
          transaction.risk.factors.map((factor) => (
            <div key={`${factor.label}-${factor.impact}`} className="factor-row">
              <span className={factor.impact < 0 ? "positive-impact" : "negative-impact"}>
                {factor.impact > 0 ? "+" : ""}
                {factor.impact}
              </span>
              <div>
                <strong>{factor.label}</strong>
                <p>{factor.detail}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </article>
  );
}

function EscrowCard({ transaction }: { transaction: EscrowTransaction }) {
  const progress = getEscrowProgress(transaction.status);

  return (
    <article className="escrow-card">
      <div className="escrow-header">
        <div>
          <span>{transaction.request.id}</span>
          <h3>
            {transaction.request.sender.fullName} to {transaction.request.recipientName}
          </h3>
        </div>
        <RiskBadge level={transaction.risk.level} compact />
      </div>

      <div className="amount-line">
        <strong>{formatCurrency(transaction.request.sourceAmount, transaction.request.sourceCurrency)}</strong>
        <ArrowRightLeft size={18} />
        <strong>{formatCurrency(transaction.targetAmount, transaction.request.targetCurrency)}</strong>
      </div>

      <div className="status-pill">{getStatusLabel(transaction.status)}</div>

      <div className="timeline">
        {progress.steps.slice(0, 5).map((step, index) => (
          <div
            key={step}
            className={clsx("timeline-step", {
              done: progress.activeIndex >= index,
              blocked: progress.activeIndex === -1,
            })}
          >
            <span />
            <small>{getStatusLabel(step)}</small>
          </div>
        ))}
      </div>

      <div className="audit-log">
        {transaction.auditTrail.map((event) => (
          <div key={event.id}>
            <strong>{event.title}</strong>
            <p>{event.detail}</p>
          </div>
        ))}
      </div>
    </article>
  );
}

function ComplianceSection() {
  const controls = [
    {
      title: "KYC/KYB gates before funds move",
      copy: "Escrow funding is disabled when identity verification is incomplete or rejected.",
      icon: <UserCheck size={24} />,
    },
    {
      title: "AML and sanctions stops",
      copy: "Sanctions hits produce a reject decision and preserve an audit trail for compliance review.",
      icon: <FileCheck2 size={24} />,
    },
    {
      title: "Separated escrow lifecycle",
      copy: "Funds are held, reviewed, confirmed, disputed, or released through explicit lifecycle states.",
      icon: <Landmark size={24} />,
    },
    {
      title: "Webhook-ready operations",
      copy: "Provider webhooks can update KYC decisions, payment settlement, chargebacks, and release events.",
      icon: <RadioTower size={24} />,
    },
  ];

  return (
    <section id="compliance" className="section shell compliance-section">
      <div className="section-heading">
        <p className="eyebrow">Compliance controls</p>
        <h2>Built for the operating discipline a fintech MVP needs.</h2>
        <p>
          MyMoni ships with the screens and domain rules needed to demonstrate a credible launch
          path to banking partners, payment providers, compliance reviewers, and early customers.
        </p>
      </div>
      <div className="control-grid">
        {controls.map((control) => (
          <article key={control.title} className="control-card">
            <div>{control.icon}</div>
            <h3>{control.title}</h3>
            <p>{control.copy}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

function Metric({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="metric">
      <div>{icon}</div>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function RiskBadge({ level, compact = false }: { level: RiskLevel; compact?: boolean }) {
  return <span className={clsx("risk-badge", level, { compact })}>{level}</span>;
}

function getIntegrationIcon(category: string) {
  switch (category) {
    case "KYC/AML":
      return <ShieldCheck size={22} />;
    case "FX Rates":
      return <Globe2 size={22} />;
    case "Payments":
      return <Banknote size={22} />;
    case "Escrow":
      return <Lock size={22} />;
    case "Notifications":
      return <BellRing size={22} />;
    default:
      return <Activity size={22} />;
  }
}

export default App;
