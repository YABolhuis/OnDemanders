/** The plans the pricing table sells. Checkout links stay on the plans page, not the landing. */
export const planIds = ["monthly", "yearly", "lifetime"] as const;

export type PlanId = (typeof planIds)[number];

export function parsePlanId(value: string): PlanId | undefined {
  return planIds.find((plan) => plan === value);
}
