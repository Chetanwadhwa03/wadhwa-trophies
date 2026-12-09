'use server';

import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { assertSameOrigin, requireSession, destroySession } from '@/lib/auth';
import { db } from '@/lib/db';
import { orderSchema } from '@/lib/crm';

export type ActionResult = { error?: string; success?: boolean };

export async function saveOrder(input: unknown): Promise<ActionResult> {
  await requireSession();
  await assertSameOrigin();
  const parsed = orderSchema.safeParse(input);
  if (!parsed.success)
    return { error: parsed.error.issues.map((issue) => issue.message).join(' ') };
  const order = parsed.data;
  if (order.id && !order.version)
    return { error: 'Missing order version. Reload and try again.' };
  const transaction = await db().transaction();
  try {
    if (order.id) {
      const existing = await transaction.execute({
        sql: 'SELECT version FROM orders WHERE id = $1 AND archived = 0 FOR UPDATE',
        args: [order.id],
      });
      if (!existing.rows.length || Number(existing.rows[0].version) !== order.version) {
        await transaction.rollback();
        return { error: 'This order has changed. Reload before editing it again.' };
      }
    }
    const now = new Date().toISOString();
    await transaction.execute({
      sql: `INSERT INTO clients(id, name, phone, organisation, created_at) VALUES ($1, $2, $3, $4, $5)
        ON CONFLICT(phone) DO UPDATE SET name = excluded.name, organisation = excluded.organisation`,
      args: [randomUUID(), order.name, order.phone, order.organisation, now],
    });
    const client = await transaction.execute({
      sql: 'SELECT id FROM clients WHERE phone = $1',
      args: [order.phone],
    });
    const clientId = String(client.rows[0].id);
    const values = [
      clientId,
      order.title,
      order.quantity,
      order.order_date,
      order.event_date || null,
      order.next_tournament || null,
      order.total,
      order.cost,
      order.paid,
      order.status,
      order.notes,
      order.cost_pending ? 1 : 0,
      now,
    ];
    const orderId = order.id ?? randomUUID();
    if (order.id) {
      const updated = await transaction.execute({
        sql: `UPDATE orders SET
          followup_done = CASE WHEN COALESCE(next_tournament, '') <> $1 THEN 0 ELSE followup_done END,
          client_id = $2, title = $3, quantity = $4, order_date = $5, event_date = $6, next_tournament = $7,
          total_paise = $8, cost_paise = $9, paid_paise = $10, status = $11, notes = $12,
          cost_pending = $13, updated_at = $14, version = version + 1
          WHERE id = $15 AND version = $16`,
        args: [order.next_tournament, ...values, order.id, order.version!],
      });
      if (updated.rowsAffected !== 1) throw new Error('Stale order version');
    } else {
      await transaction.execute({
        sql: `INSERT INTO orders(client_id, title, quantity, order_date, event_date, next_tournament,
          total_paise, cost_paise, paid_paise, status, notes, cost_pending, updated_at, id, created_at)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)`,
        args: [...values, orderId, now],
      });
    }
    // The order's lines are rewritten as a whole on every save, inside the same transaction.
    await transaction.execute({
      sql: 'DELETE FROM order_items WHERE order_id = $1',
      args: [orderId],
    });
    for (const [position, item] of order.items.entries()) {
      await transaction.execute({
        sql: `INSERT INTO order_items(id, order_id, position, model_code, size_label,
          description, quantity, unit_cost_paise, unit_price_paise)
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        args: [
          randomUUID(),
          orderId,
          position,
          item.model_code,
          item.size_label,
          item.description,
          item.quantity,
          item.unit_cost,
          item.unit_price,
        ],
      });
    }
    await transaction.commit();
    revalidatePath('/studio');
    return { success: true };
  } catch {
    await transaction.rollback();
    return {
      error:
        'We could not save the order. Your changes have not been committed. Please try again.',
    };
  } finally {
    transaction.close();
  }
}

export async function updateOrderFlag(
  id: string,
  version: number,
  flag: 'archived' | 'followup_done',
  value: boolean,
): Promise<ActionResult> {
  await requireSession();
  await assertSameOrigin();
  if (
    !z.string().uuid().safeParse(id).success ||
    !Number.isInteger(version) ||
    version < 1 ||
    !['archived', 'followup_done'].includes(flag) ||
    typeof value !== 'boolean'
  ) {
    return { error: 'Invalid update.' };
  }
  try {
    const result = await db().execute({
      sql: `UPDATE orders SET ${flag} = $1, updated_at = $2, version = version + 1 WHERE id = $3 AND version = $4`,
      args: [value ? 1 : 0, new Date().toISOString(), id, version],
    });
    if (!result.rowsAffected)
      return { error: 'This order changed. Reload and try again.' };
    revalidatePath('/studio');
    return { success: true };
  } catch {
    return { error: 'Could not update the order. Please try again.' };
  }
}

export async function logoutAction() {
  await assertSameOrigin();
  await destroySession();
  redirect('/studio/login');
}
