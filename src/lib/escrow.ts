import { EscrowStatus } from "@prisma/client";

const transitions: Record<EscrowStatus, EscrowStatus[]> = {
  DRAFT: [EscrowStatus.UNDER_REVIEW, EscrowStatus.CANCELLED],
  UNDER_REVIEW: [EscrowStatus.PENDING_KYC, EscrowStatus.READY_TO_FUND, EscrowStatus.CANCELLED],
  PENDING_KYC: [EscrowStatus.READY_TO_FUND, EscrowStatus.CANCELLED],
  READY_TO_FUND: [EscrowStatus.FUNDS_SECURED, EscrowStatus.CANCELLED],
  FUNDS_SECURED: [EscrowStatus.IN_ESCROW, EscrowStatus.DISPUTED, EscrowStatus.CANCELLED],
  IN_ESCROW: [EscrowStatus.RELEASED, EscrowStatus.DISPUTED, EscrowStatus.CANCELLED],
  RELEASED: [],
  DISPUTED: [EscrowStatus.RELEASED, EscrowStatus.CANCELLED],
  CANCELLED: [],
};

export function assertEscrowTransition(current: EscrowStatus, next: EscrowStatus) {
  if (current === next) {
    return;
  }

  const allowed = transitions[current];
  if (!allowed.includes(next)) {
    throw new Error(`Invalid escrow transition from ${current} to ${next}.`);
  }
}

export function getNextAdminAction(status: EscrowStatus) {
  switch (status) {
    case EscrowStatus.UNDER_REVIEW:
      return EscrowStatus.READY_TO_FUND;
    case EscrowStatus.PENDING_KYC:
      return EscrowStatus.READY_TO_FUND;
    case EscrowStatus.READY_TO_FUND:
      return EscrowStatus.FUNDS_SECURED;
    case EscrowStatus.FUNDS_SECURED:
      return EscrowStatus.IN_ESCROW;
    case EscrowStatus.IN_ESCROW:
    case EscrowStatus.DISPUTED:
      return EscrowStatus.RELEASED;
    default:
      return null;
  }
}
