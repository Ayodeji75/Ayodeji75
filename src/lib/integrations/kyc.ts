import { KycStatus, type User } from "@prisma/client";

import { env } from "@/lib/env";

export async function submitKycVerification(user: User) {
  const reference = `${env.KYC_PROVIDER}_${user.id}_${Date.now()}`;

  if (env.KYC_PROVIDER === "mock") {
    return {
      provider: "mock",
      reference,
      status: KycStatus.VERIFIED,
    };
  }

  return {
    provider: env.KYC_PROVIDER,
    reference,
    status: KycStatus.PENDING,
  };
}
