import { z } from 'zod';
import { lineTotals, marginPercent } from './pricing';

const calendarDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const date = new Date(`${value}T00:00:00Z`);
    return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
  }, 'Enter a valid date');
const optionalDate = z.union([calendarDate, z.literal('')]);
const money = z
  .string()
  .regex(/^\d{1,9}(\.\d{1,2})?$/, 'Use a positive amount with at most two decimals')
  .transform((value) => Math.round(Number(value) * 100));

const optionalMoney = z
  .union([z.literal(''), z.null(), money])
  .optional()
  .transform((value) => (value === '' || value == null ? null : value));

/** One stacked line in an order: model number, quantity, cost and selling price. */
export const orderItemSchema = z
  .object({
    model_code: z.string().trim().max(40).default(''),
    size_label: z.string().trim().max(20).default(''),
    description: z.string().trim().max(200).default(''),
    quantity: z.coerce.number().int().min(1).max(100000),
    // Blank cost = not known yet. Selling price is always entered by you.
    unit_cost: optionalMoney,
    unit_price: money,
  })
  .refine((item) => item.model_code || item.description, {
    error: 'Each item needs a model number or a description.',
    path: ['model_code'],
  });
export type OrderItemInput = z.output<typeof orderItemSchema>;

export const orderSchema = z
  .object({
    id: z.string().uuid().optional(),
    version: z.coerce.number().int().positive().optional(),
    name: z.string().trim().min(2).max(100),
    phone: z
      .string()
      .trim()
      .transform((value) => value.replace(/[\s()-]/g, ''))
      .refine((value) => /^\+?[1-9]\d{7,14}$/.test(value), 'Enter a valid phone number')
      .transform((value) =>
        value.length === 10 ? `+91${value}` : `+${value.replace(/^\+/, '')}`,
      ),
    organisation: z.string().trim().max(150),
    title: z.string().trim().min(2).max(200),
    quantity: z.coerce.number().int().min(1).max(100000),
    order_date: calendarDate,
    event_date: optionalDate,
    next_tournament: optionalDate,
    // Used only for orders without item lines (older orders, or a quick total).
    total: optionalMoney,
    cost: optionalMoney,
    paid: money,
    items: z.array(orderItemSchema).max(100).default([]),
    status: z.enum([
      'Confirmed',
      'Designing',
      'Production',
      'Ready',
      'Delivered',
      'Cancelled',
    ]),
    notes: z.string().trim().max(4000),
  })
  .transform((order, context) => {
    if (order.items.length) {
      // With lines, totals always come from the lines, never from the form.
      const sums = lineTotals(
        order.items.map((item) => ({
          quantity: item.quantity,
          unit_price_paise: item.unit_price,
          unit_cost_paise: item.unit_cost,
        })),
      );
      return {
        ...order,
        quantity: sums.quantity,
        total: sums.total,
        cost: sums.cost,
        cost_pending: sums.costPending,
      };
    }
    if (order.total === null || order.cost === null) {
      context.addIssue({
        code: 'custom',
        message: 'Add at least one item, or enter the order total and cost.',
        path: ['total'],
      });
      return z.NEVER;
    }
    return { ...order, total: order.total, cost: order.cost, cost_pending: false };
  })
  .refine((order) => order.total <= 99999999999, {
    error: 'The order total is too large.',
    path: ['total'],
  })
  .refine((order) => order.paid <= order.total, {
    error: 'Amount paid cannot exceed the order total.',
    path: ['paid'],
  });

export type OrderItemRecord = {
  id: string;
  order_id: string;
  position: number;
  model_code: string;
  size_label: string;
  description: string;
  quantity: number;
  unit_cost_paise: number | null;
  unit_price_paise: number;
};

export type ClientRecord = {
  id: string;
  name: string;
  phone: string;
  organisation: string;
};
export type OrderRecord = {
  id: string;
  client_id: string;
  name: string;
  phone: string;
  organisation: string;
  title: string;
  quantity: number;
  order_date: string;
  event_date: string | null;
  next_tournament: string | null;
  followup_done: number;
  cost_pending: number;
  items: OrderItemRecord[];
  total_paise: number;
  cost_paise: number;
  paid_paise: number;
  status: string;
  notes: string;
  archived: number;
  version: number;
  updated_at: string;
  created_at: string;
};

export function todayIndia() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(
    new Date(),
  );
}

export function followupDate(event: string) {
  const date = new Date(`${event}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - 30);
  return date.toISOString().slice(0, 10);
}

export function followupDue(
  order: Pick<OrderRecord, 'next_tournament' | 'followup_done' | 'archived' | 'status'>,
  today: string,
) {
  return (
    !!order.next_tournament &&
    !order.followup_done &&
    !order.archived &&
    order.status !== 'Cancelled' &&
    followupDate(order.next_tournament) <= today
  );
}

export function orderTotals(orders: OrderRecord[]) {
  const totals = orders
    .filter((order) => !order.archived && order.status !== 'Cancelled')
    .reduce(
      (totals, order) => ({
        revenue: totals.revenue + order.total_paise,
        paid: totals.paid + order.paid_paise,
        outstanding: totals.outstanding + order.total_paise - order.paid_paise,
        profit: totals.profit + order.total_paise - order.cost_paise,
        count: totals.count + 1,
        costPending: totals.costPending + (order.cost_pending ? 1 : 0),
      }),
      { revenue: 0, paid: 0, outstanding: 0, profit: 0, count: 0, costPending: 0 },
    );
  return { ...totals, margin: marginPercent(totals.revenue, totals.profit) };
}

/** Short text for an order's lines, e.g. "PC-20 L ×10, Custom shield ×2". */
export function itemsSummary(items: OrderItemRecord[]) {
  return items
    .map(
      (item) =>
        `${[item.model_code || item.description, item.size_label].filter(Boolean).join(' ')} ×${item.quantity}`,
    )
    .join(', ');
}

export function formatMoney(paise: number) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(paise / 100);
}

export function csvCell(value: unknown) {
  let text = String(value ?? '');
  // Prevent spreadsheet formula execution when someone opens an exported file.
  if (/^[\s]*[=+@\-\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}
