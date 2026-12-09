# CRM: items inside an order, profit and margin

This change touches only the staff CRM (`/studio`). The public website is unchanged.

## What changed

1. **Stacked items in each order.** Add as many lines as you need. Each line has a
   model number, size (optional), quantity, cost per piece and selling price per
   piece, plus an optional description or engraving note.
   - You type every cost and selling price. Nothing is filled in automatically.
   - Each line shows its total, profit and margin, and a guide selling price from
     the quantity bands below (a hint only).
   - Cost unknown when the order is taken? Leave it blank. The order shows
     **Cost pending** and its profit is provisional until you edit it and add the cost.
2. **The CRM does the sums.** Order total, total cost and number of pieces come
   from the lines. Older orders without lines keep their typed totals and still work.
3. **Dashboard.**
   - Period filter: this month, last month, this or last financial year (April–March),
     or custom dates.
   - Cards: Sales, Payments received, Outstanding, Gross profit and **Profit margin**
     for the selected period, with a count of orders whose cost is pending.
   - Each order row shows its items, margin and a Cost pending flag.
   - The CSV export adds items, margin and cost-pending columns.

## Guide price bands (`lib/pricing.ts`)

| Pieces in the line | Guide margin |
| ------------------ | ------------ |
| 1–3                | 40%          |
| 4–10               | 35%          |
| 11–50              | 30%          |
| 51–100             | 25%          |
| over 100           | 20%          |

Margin = profit ÷ selling price, so a ₹100 cost at 40% gives a ₹166.67 guide.
Change `marginTiers` to adjust the bands.

## Files

New: `lib/pricing.ts`, `components/studio/order-items.tsx`, `tests/pricing.test.ts`.

Changed:

- `lib/schema.ts`: new `order_items` table; new `orders.cost_pending` column
- `lib/crm.ts`: item lines in validation; totals from lines; margin
- `app/studio/actions.ts`: saves the lines in the same transaction as the order
- `app/studio/(private)/page.tsx`: loads each order's lines
- `components/studio/order-editor.tsx`: Items section
- `components/studio/dashboard.tsx`: period filter, margin, items in the table
- `app/studio/export/route.ts`: items, margin, cost-pending columns
- `app/studio/studio.css`: styles
- `tests/business.test.ts`: totals now also return count, pending and margin

## Database

`npm run db:init` adds the new table and column. It never deletes or changes
existing customers or orders. Back up (or branch) your Neon database first.
