/**
 * Pricing rules for Wadhwa Trophies. All money is in paise (₹1 = 100 paise).
 *
 * "Margin" everywhere in the CRM means profit as a share of the SELLING price:
 *   margin % = (selling − cost) ÷ selling × 100
 * So a 40% margin on a ₹100 cost suggests ₹166.67, not ₹140.
 * To price on cost instead (a markup), change `suggestedUnitPrice` only.
 */

export type MarginTier = { maxQuantity: number; marginPercent: number; label: string };

// Quantity bands. Boundaries are inclusive of the upper number: 3 pieces → 40%.
export const marginTiers: MarginTier[] = [
  { maxQuantity: 3, marginPercent: 40, label: '1–3 pcs' },
  { maxQuantity: 10, marginPercent: 35, label: '4–10 pcs' },
  { maxQuantity: 50, marginPercent: 30, label: '11–50 pcs' },
  { maxQuantity: 100, marginPercent: 25, label: '51–100 pcs' },
  { maxQuantity: Number.POSITIVE_INFINITY, marginPercent: 20, label: '100+ pcs' },
];

export function tierFor(quantity: number): MarginTier {
  return marginTiers.find((tier) => quantity <= tier.maxQuantity) ?? marginTiers.at(-1)!;
}

/** Suggested selling price for one piece. A guide only: the CRM never fills it in. */
export function suggestedUnitPrice(unitCostPaise: number, quantity: number) {
  const { marginPercent } = tierFor(quantity);
  return Math.round(unitCostPaise / (1 - marginPercent / 100));
}

/** Profit ÷ revenue as a percentage, or null when there is no revenue. */
export function marginPercent(revenuePaise: number, profitPaise: number) {
  if (revenuePaise <= 0) return null;
  return (profitPaise / revenuePaise) * 100;
}

export function formatPercent(value: number | null) {
  return value === null ? '—' : `${value.toFixed(1)}%`;
}

export type LineInput = {
  quantity: number;
  unit_price_paise: number;
  unit_cost_paise: number | null;
};

/** Order totals from its lines. Unknown costs count as 0 and mark the order pending. */
export function lineTotals(lines: LineInput[]) {
  return lines.reduce(
    (sum, line) => ({
      quantity: sum.quantity + line.quantity,
      total: sum.total + line.quantity * line.unit_price_paise,
      cost: sum.cost + line.quantity * (line.unit_cost_paise ?? 0),
      costPending: sum.costPending || line.unit_cost_paise === null,
    }),
    { quantity: 0, total: 0, cost: 0, costPending: false },
  );
}
