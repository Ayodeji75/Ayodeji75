import { EscrowStatus } from "@prisma/client";
import { describe, expect, it } from "vitest";

import { assertEscrowTransition, getNextAdminAction } from "@/lib/escrow";

describe("escrow workflow", () => {
  it("allows a valid progression into escrow", () => {
    expect(() => assertEscrowTransition(EscrowStatus.READY_TO_FUND, EscrowStatus.FUNDS_SECURED)).not.toThrow();
    expect(() => assertEscrowTransition(EscrowStatus.FUNDS_SECURED, EscrowStatus.IN_ESCROW)).not.toThrow();
  });

  it("blocks invalid transitions", () => {
    expect(() => assertEscrowTransition(EscrowStatus.DRAFT, EscrowStatus.RELEASED)).toThrow(
      "Invalid escrow transition",
    );
  });

  it("suggests the next admin action", () => {
    expect(getNextAdminAction(EscrowStatus.UNDER_REVIEW)).toBe(EscrowStatus.READY_TO_FUND);
    expect(getNextAdminAction(EscrowStatus.RELEASED)).toBeNull();
  });
});
