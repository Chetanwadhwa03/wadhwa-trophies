import { hasSession } from '@/lib/auth';
import { db } from '@/lib/db';
import { csvCell } from '@/lib/crm';

export async function GET() {
  if (!(await hasSession())) return new Response('Unauthorised', { status: 401 });
  const result = await db()
    .execute(`SELECT clients.name, clients.phone, clients.organisation,
    orders.title,
    (SELECT string_agg(
        TRIM(CONCAT_WS(' ', NULLIF(item.model_code, ''), NULLIF(item.size_label, ''),
          CASE WHEN item.description <> '' THEN '(' || item.description || ')' END))
        || ' x' || item.quantity
        || ' @ ' || (item.unit_price_paise / 100.0)::text
        || ' (cost ' || COALESCE((item.unit_cost_paise / 100.0)::text, 'pending') || ')',
        '; ' ORDER BY item.position)
      FROM order_items item WHERE item.order_id = orders.id) AS items,
    orders.quantity, orders.order_date, orders.event_date, orders.next_tournament,
    orders.total_paise / 100.0 AS total_inr, orders.cost_paise / 100.0 AS cost_inr,
    orders.paid_paise / 100.0 AS paid_inr,
    (orders.total_paise - orders.cost_paise) / 100.0 AS gross_profit_inr,
    CASE WHEN orders.total_paise > 0
      THEN ROUND((orders.total_paise - orders.cost_paise) * 100.0 / orders.total_paise, 1)
    END AS margin_pct,
    CASE WHEN orders.cost_pending = 1 THEN 'yes' ELSE 'no' END AS cost_pending,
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
