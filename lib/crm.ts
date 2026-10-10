import { z } from 'zod';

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
    total: money,
    cost: money,
    paid: money,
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
  .refine((order) => order.paid <= order.total, {
    error: 'Amount paid cannot exceed the order total.',
    path: ['paid'],
  });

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
  return orders
    .filter((order) => !order.archived && order.status !== 'Cancelled')
    .reduce(
      (totals, order) => ({
        revenue: totals.revenue + order.total_paise,
        paid: totals.paid + order.paid_paise,
        outstanding: totals.outstanding + order.total_paise - order.paid_paise,
        profit: totals.profit + order.total_paise - order.cost_paise,
      }),
      { revenue: 0, paid: 0, outstanding: 0, profit: 0 },
    );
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
