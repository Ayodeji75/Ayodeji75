import {
  AlertTriangle,
  ArrowRightLeft,
  BadgeCheck,
  Banknote,
  CheckCircle2,
  Clock3,
  FileLock2,
  Globe2,
  Landmark,
  LockKeyhole,
  MessageSquareWarning,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UsersRound,
  WalletCards,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { escrowProtections, escrowScenarios } from './domain/escrow';
import {
  calculateExchangeQuote,
  convertCurrency,
  currencies,
  currencyNames,
  formatMoney,
  type CurrencyCode,
  type QuoteRequest,
} from './domain/money';
import { assessTradeRisk } from './domain/risk';
import { integrations, launchMetrics } from './data/integrations';

const trustStats = [
  { value: '$12.4M', label: 'simulated escrow volume monitored' },
  { value: '96%', label: 'transfers auto-cleared after escrow proof' },
  { value: '4-layer', label: 'risk stack before payout release' },
];

const customerTiers: QuoteRequest['customerTier'][] = ['starter', 'verified', 'business'];

const disputeItems = [
  {
    title: 'Evidence vault',
    body: 'Store receipts, bank confirmations, chat records, and ID checks against the escrow event timeline.',
  },
  {
    title: 'Resolution playbooks',
    body: 'Refund, partial release, and full release decisions are guided by risk tier and supporting proof.',
  },
  {
    title: 'Ops queue',
    body: 'Escalated transactions land in a manual review queue with the reason codes needed by support.',
  },
];

function App() {
  const [amount, setAmount] = useState(2500);
  const [fromCurrency, setFromCurrency] = useState<CurrencyCode>('USD');
  const [toCurrency, setToCurrency] = useState<CurrencyCode>('NGN');
  const [tier, setTier] = useState<QuoteRequest['customerTier']>('verified');
  const [senderVerified, setSenderVerified] = useState(true);
  const [receiverVerified, setReceiverVerified] = useState(false);
  const [deviceTrusted, setDeviceTrusted] = useState(false);
  const [previousDisputes, setPreviousDisputes] = useState(1);

  const safeAmount = Number.isFinite(amount) && amount > 0 ? amount : 1;
  const quote = useMemo(
    () =>
      calculateExchangeQuote({
        amount: safeAmount,
        from: fromCurrency,
        to: toCurrency,
        customerTier: tier,
      }),
    [fromCurrency, safeAmount, tier, toCurrency],
  );

  const risk = useMemo(
    () =>
      assessTradeRisk({
        amountUsd: convertCurrency(safeAmount, fromCurrency, 'USD'),
        senderVerified,
        receiverVerified,
        senderCountry: 'US',
        receiverCountry: toCurrency === 'NGN' ? 'NG' : 'GB',
        currencyPair: `${fromCurrency}/${toCurrency}`,
        previousDisputes,
        deviceTrusted,
        velocity24h: safeAmount > 8000 ? 4 : 2,
      }),
    [
      deviceTrusted,
      fromCurrency,
      previousDisputes,
      receiverVerified,
      safeAmount,
      senderVerified,
      toCurrency,
    ],
  );

  const selectedScenario =
    risk.tier === 'high' ? escrowScenarios[1] : escrowScenarios[0];

  return (
    <main>
      <section className="hero">
        <nav className="nav">
          <a href="#top" className="brand" aria-label="MyMoni home">
            <span className="brand-mark">M</span>
            <span>MyMoni</span>
          </a>
          <div className="nav-links">
            <a href="#exchange">Exchange</a>
            <a href="#escrow">Escrow</a>
            <a href="#risk">Risk</a>
            <a href="#integrations">Integrations</a>
          </div>
          <a className="nav-cta" href="#exchange">
            Launch MVP
          </a>
        </nav>

        <div className="hero-grid" id="top">
          <div className="hero-copy">
            <div className="eyebrow">
              <ShieldCheck size={18} /> Secure currency exchange with escrow
            </div>
            <h1>Exchange money confidently while MyMoni protects both sides.</h1>
            <p>
              MyMoni combines cross-border currency quotes, escrow locking, fraud-risk
              scoring, evidence capture, and release controls in one market-ready MVP.
            </p>
            <div className="hero-actions">
              <a href="#exchange" className="primary-button">
                Try the exchange flow
              </a>
              <a href="#integrations" className="secondary-button">
                View launch stack
              </a>
            </div>
            <div className="trust-strip" aria-label="MyMoni platform metrics">
              {trustStats.map((stat) => (
                <div key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="hero-card glass-card">
            <div className="card-header">
              <span>Live escrow quote</span>
              <span className={`risk-pill ${risk.tier}`}>{risk.tier} risk</span>
            </div>
            <div className="amount-preview">
              <span>You send</span>
              <strong>{formatMoney(quote.totalDebit, fromCurrency)}</strong>
            </div>
            <div className="swap-line">
              <span>{fromCurrency}</span>
              <ArrowRightLeft size={22} />
              <span>{toCurrency}</span>
            </div>
            <div className="recipient-preview">
              <span>Recipient receives</span>
              <strong>{formatMoney(quote.recipientAmount, toCurrency)}</strong>
            </div>
            <div className="mini-ledger">
              <div>
                <span>FX fee</span>
                <strong>{formatMoney(quote.feeAmount, fromCurrency)}</strong>
              </div>
              <div>
                <span>Escrow protection</span>
                <strong>{formatMoney(quote.escrowFee, fromCurrency)}</strong>
              </div>
              <div>
                <span>Quote lock</span>
                <strong>{quote.expiresInMinutes} min</strong>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section exchange-section" id="exchange">
        <div className="section-heading">
          <div className="eyebrow">
            <WalletCards size={18} /> Exchange desk
          </div>
          <h2>Instant quote, clear fees, protected settlement.</h2>
          <p>
            Customers can price a transfer, select verification level, and see the
            escrow total before committing funds.
          </p>
        </div>

        <div className="exchange-grid">
          <div className="panel quote-form">
            <label>
              Amount
              <input
                type="number"
                min="1"
                value={amount}
                onChange={(event) => setAmount(Number(event.target.value))}
              />
            </label>
            <div className="field-grid">
              <label>
                From
                <select
                  value={fromCurrency}
                  onChange={(event) => setFromCurrency(event.target.value as CurrencyCode)}
                >
                  {currencies.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency} - {currencyNames[currency]}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                To
                <select
                  value={toCurrency}
                  onChange={(event) => setToCurrency(event.target.value as CurrencyCode)}
                >
                  {currencies.map((currency) => (
                    <option key={currency} value={currency}>
                      {currency} - {currencyNames[currency]}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Customer tier
              <select
                value={tier}
                onChange={(event) =>
                  setTier(event.target.value as QuoteRequest['customerTier'])
                }
              >
                {customerTiers.map((customerTier) => (
                  <option key={customerTier} value={customerTier}>
                    {customerTier}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="panel quote-result">
            <div className="quote-row">
              <span>Locked exchange rate</span>
              <strong>
                1 {fromCurrency} = {quote.rate.toLocaleString(undefined, { maximumFractionDigits: 4 })}{' '}
                {toCurrency}
              </strong>
            </div>
            <div className="quote-row">
              <span>Recipient gets</span>
              <strong>{formatMoney(quote.recipientAmount, toCurrency)}</strong>
            </div>
            <div className="quote-row">
              <span>Total debit</span>
              <strong>{formatMoney(quote.totalDebit, fromCurrency)}</strong>
            </div>
            <button type="button" className="primary-button full">
              Create escrow request
            </button>
          </div>
        </div>
      </section>

      <section className="section split-section" id="escrow">
        <div className="panel dark-panel">
          <div className="eyebrow">
            <LockKeyhole size={18} /> Escrow workflow
          </div>
          <h2>{selectedScenario.title}</h2>
          <p>
            {selectedScenario.value} with {selectedScenario.counterparty}. Funds are
            held until the release conditions match the transaction risk profile.
          </p>
          <div className="timeline">
            {selectedScenario.steps.map((step) => (
              <div className={`timeline-step ${step.status}`} key={step.title}>
                <span className="timeline-dot" />
                <div>
                  <strong>{step.title}</strong>
                  <p>{step.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="panel protection-panel">
          <div className="eyebrow">
            <FileLock2 size={18} /> Built-in protections
          </div>
          <h2>Escrow guardrails for both sides of the trade.</h2>
          <ul className="check-list">
            {escrowProtections.map((protection) => (
              <li key={protection}>
                <CheckCircle2 size={18} />
                {protection}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section risk-section" id="risk">
        <div className="section-heading">
          <div className="eyebrow">
            <AlertTriangle size={18} /> Fraud-risk mitigation
          </div>
          <h2>Adaptive release rules before money moves.</h2>
          <p>
            Tune these customer and device signals to see how MyMoni changes the
            escrow action from auto-approval to manual review or escalation.
          </p>
        </div>

        <div className="risk-grid">
          <div className="panel risk-controls">
            <Toggle
              label="Sender verified"
              checked={senderVerified}
              onChange={setSenderVerified}
            />
            <Toggle
              label="Receiver verified"
              checked={receiverVerified}
              onChange={setReceiverVerified}
            />
            <Toggle
              label="Trusted device"
              checked={deviceTrusted}
              onChange={setDeviceTrusted}
            />
            <label>
              Previous disputes
              <input
                type="range"
                min="0"
                max="4"
                value={previousDisputes}
                onChange={(event) => setPreviousDisputes(Number(event.target.value))}
              />
              <span>{previousDisputes}</span>
            </label>
          </div>

          <div className="panel risk-card">
            <div className="score-ring" style={{ '--score': risk.score } as React.CSSProperties}>
              <strong>{risk.score}</strong>
              <span>risk score</span>
            </div>
            <div>
              <span className={`risk-pill ${risk.tier}`}>{risk.action.replaceAll('_', ' ')}</span>
              <h3>{risk.summary}</h3>
            </div>
            <div className="signals">
              {risk.signals.length === 0 ? (
                <p>No material risk signals detected.</p>
              ) : (
                risk.signals.map((signal) => (
                  <div className={`signal ${signal.severity}`} key={signal.label}>
                    <span>{signal.label}</span>
                    <strong>+{signal.points}</strong>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="section dispute-section">
        <div className="section-heading">
          <div className="eyebrow">
            <MessageSquareWarning size={18} /> Dispute operations
          </div>
          <h2>Support-ready tools for contested trades.</h2>
        </div>
        <div className="feature-grid">
          {disputeItems.map((item) => (
            <article className="feature-card" key={item.title}>
              <BadgeCheck size={24} />
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section integrations-section" id="integrations">
        <div className="section-heading">
          <div className="eyebrow">
            <Globe2 size={18} /> MVP integrations
          </div>
          <h2>Launch stack mapped for payments, compliance, and operations.</h2>
          <p>
            The app is wired around the integration points needed for an MVP launch.
            Add sandbox keys from the environment template to connect real providers.
          </p>
        </div>

        <div className="metric-grid">
          {launchMetrics.map((metric) => (
            <div className="metric-card" key={metric.label}>
              <strong>{metric.value}</strong>
              <span>{metric.label}</span>
            </div>
          ))}
        </div>

        <div className="integration-grid">
          {integrations.map((integration) => (
            <article className="integration-card" key={integration.name}>
              <div>
                <span>{integration.category}</span>
                <h3>{integration.name}</h3>
              </div>
              <p>{integration.purpose}</p>
              <span className={`status ${integration.status}`}>
                {integration.status.replaceAll('_', ' ')}
              </span>
            </article>
          ))}
        </div>
      </section>

      <footer>
        <div>
          <a href="#top" className="brand">
            <span className="brand-mark">M</span>
            <span>MyMoni</span>
          </a>
          <p>Currency exchange protected by escrow and risk intelligence.</p>
        </div>
        <div className="footer-actions">
          <span>
            <Landmark size={16} /> Ledger-ready
          </span>
          <span>
            <UsersRound size={16} /> Support-ready
          </span>
          <span>
            <TrendingUp size={16} /> Growth-ready
          </span>
        </div>
      </footer>
    </main>
  );
}

type ToggleProps = {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
};

function Toggle({ label, checked, onChange }: ToggleProps) {
  return (
    <button
      type="button"
      className={`toggle ${checked ? 'checked' : ''}`}
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
    >
      <span>{label}</span>
      <span className="toggle-track">
        <span className="toggle-thumb" />
      </span>
    </button>
  );
}

export default App;
