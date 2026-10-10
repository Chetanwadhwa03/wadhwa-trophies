import { hasSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { csvCell } from '@/lib/crm';

export async function GET() {
  if (!(await hasSession())) return new Response('Unauthorised', { status: 401 });
  const result = await db()
    .execute(`SELECT clients.name, clients.phone, clients.organisation,
    orders.title, orders.quantity, orders.order_date, orders.event_date, orders.next_tournament,
    orders.total_paise / 100.0 AS total_inr, orders.cost_paise / 100.0 AS cost_inr,
    orders.paid_paise / 100.0 AS paid_inr,
    (orders.total_paise - orders.cost_paise) / 100.0 AS gross_profit_inr,
    orders.status, orders.notes, orders.archived, orders.followup_done
    FROM orders JOIN clients ON clients.id = orders.client_id ORDER BY orders.order_date DESC`);
  const csv = [
    result.columns.map(csvCell).join(','),
    ...result.rows.map((row) =>
      result.columns.map((column) => csvCell(row[column])).join(','),
    ),
  ].join('\r\n');
  return new Response(`\uFEFF${csv}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="wadhwa-orders.csv"',
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
}
