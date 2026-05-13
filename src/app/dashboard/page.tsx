import { getDashboardData } from "@/lib/data";
import type { DashboardPayload } from "@/lib/types";
import { DashboardShell } from "@/components/dashboard-shell";

export default async function DashboardPage() {
  const data = await getDashboardData();

  const payload: DashboardPayload = {
    metrics: data.metrics,
    alerts: data.alerts,
    quotes: data.quotes.map((quote) => ({
      id: quote.id,
      createdAt: quote.createdAt.toISOString(),
      customerName: quote.customerName,
      sourceCurrency: quote.sourceCurrency,
      destinationCurrency: quote.destinationCurrency,
      sourceAmount: quote.sourceAmount,
      destinationAmount: quote.destinationAmount,
      feeAmount: quote.feeAmount,
      expiresAt: quote.expiresAt.toISOString(),
      providerName: quote.providerName,
    })),
    deals: data.deals.map((deal) => ({
      id: deal.id,
      createdAt: deal.createdAt.toISOString(),
      customerName: deal.customerName,
      customerEmail: deal.customerEmail,
      customerTier: deal.customerTier,
      sourceCurrency: deal.sourceCurrency,
      destinationCurrency: deal.destinationCurrency,
      sourceAmount: deal.sourceAmount,
      destinationAmount: deal.destinationAmount,
      feeAmount: deal.feeAmount,
      beneficiaryName: deal.beneficiaryName,
      beneficiaryCountry: deal.beneficiaryCountry,
      payoutMethod: deal.payoutMethod,
      purpose: deal.purpose,
      releaseCondition: deal.releaseCondition,
      tradeStatus: deal.tradeStatus,
      kycStatus: deal.kycStatus,
      sanctionsStatus: deal.sanctionsStatus,
      riskScore: deal.riskScore,
      riskReasons: deal.riskReasons as string[],
      escrowProvider: deal.escrowProvider,
      providerReference: deal.providerReference,
      events: deal.events.map((event) => ({
        id: event.id,
        createdAt: event.createdAt.toISOString(),
        actor: event.actor,
        type: event.type,
        description: event.description,
      })),
    })),
  };

  return <DashboardShell initialData={payload} />;
}
