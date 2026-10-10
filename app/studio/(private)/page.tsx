import { requireSession } from '@/lib/auth';
import { db } from '@/lib/db';
import type { ClientRecord, OrderRecord } from '@/lib/crm';
import { Dashboard } from '@/components/studio/dashboard';

export default async function Studio() {
  await requireSession();
  const [orders, clients] = await Promise.all([
    db().execute(`SELECT orders.*, clients.name, clients.phone, clients.organisation
      FROM orders JOIN clients ON orders.client_id = clients.id
      ORDER BY orders.order_date DESC, orders.created_at DESC LIMIT 10000`),
    db().execute(
      'SELECT id, name, phone, organisation FROM clients ORDER BY name LIMIT 10000',
    ),
  ]);
  return (
    <Dashboard
      orders={
        orders.rows.map((row) => ({
          ...row,
          total_paise: Number(row.total_paise),
          cost_paise: Number(row.cost_paise),
          paid_paise: Number(row.paid_paise),
        })) as OrderRecord[]
      }
      clients={clients.rows as unknown as ClientRecord[]}
    />
  );
}
