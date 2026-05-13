import { env } from "@/lib/env";

export async function provisionEscrowReference(transactionId: string) {
  return {
    provider: env.ESCROW_PROVIDER,
    reference: `${env.ESCROW_PROVIDER}_${transactionId}_${Date.now()}`,
  };
}
