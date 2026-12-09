import { requireSession } from '@/lib/auth';
import { db } from '@/lib/db';
import type { ClientRecord, OrderItemRecord, OrderRecord } from '@/lib/crm';
import { Dashboard } from '@/components/studio/dashboard';

export default async function Studio() {
  await requireSession();
  const [orders, clients, items] = await Promise.all([
    db().execute(`SELECT orders.*, clients.name, clients.phone, clients.organisation
      FROM orders JOIN clients ON orders.client_id = clients.id
      ORDER BY orders.order_date DESC, orders.created_at DESC LIMIT 10000`),
    db().execute(
      'SELECT id, name, phone, organisation FROM clients ORDER BY name LIMIT 10000',
    ),
    db().execute('SELECT * FROM order_items ORDER BY order_id, position'),
  ]);
  const itemsByOrder = new Map<string, OrderItemRecord[]>();
  for (const row of items.rows) {
    const item = {
      ...row,
      quantity: Number(row.quantity),
      position: Number(row.position),
      unit_price_paise: Number(row.unit_price_paise),
      unit_cost_paise: row.unit_cost_paise === null ? null : Number(row.unit_cost_paise),
    } as OrderItemRecord;
    itemsByOrder.set(item.order_id, [...(itemsByOrder.get(item.order_id) ?? []), item]);
  }
  return (
    <Dashboard
      orders={
        orders.rows.map((row) => ({
          ...row,
          total_paise: Number(row.total_paise),
          cost_paise: Number(row.cost_paise),
          paid_paise: Number(row.paid_paise),
          cost_pending: Number(row.cost_pending ?? 0),
          items: itemsByOrder.get(String(row.id)) ?? [],
        })) as OrderRecord[]
      }
      clients={clients.rows as unknown as ClientRecord[]}
    />
  );
}
