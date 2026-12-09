import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import type { Pool } from 'pg';
import { createDatabase } from '../lib/db';
import { schemaStatements } from '../lib/schema';
import { orderSchema, orderTotals, type OrderRecord } from '../lib/crm';
import { lineTotals, marginPercent, suggestedUnitPrice, tierFor } from '../lib/pricing';

test('quantity bands pick the right margin, boundaries inclusive', () => {
  assert.equal(tierFor(1).marginPercent, 40);
  assert.equal(tierFor(3).marginPercent, 40);
  assert.equal(tierFor(4).marginPercent, 35);
  assert.equal(tierFor(10).marginPercent, 35);
  assert.equal(tierFor(11).marginPercent, 30);
  assert.equal(tierFor(50).marginPercent, 30);
  assert.equal(tierFor(51).marginPercent, 25);
  assert.equal(tierFor(100).marginPercent, 25);
  assert.equal(tierFor(101).marginPercent, 20);
  assert.equal(tierFor(5000).marginPercent, 20);
});

test('guide price is a margin on selling price', () => {
  // ₹100 cost at 40% margin → ₹166.67 (profit 66.67 is 40% of 166.67).
  assert.equal(suggestedUnitPrice(10000, 2), 16667);
  assert.equal(suggestedUnitPrice(10000, 200), 12500);
  assert.equal(marginPercent(0, 0), null);
  assert.equal(marginPercent(20000, 5000), 25);
});

test('order lines drive totals and flag unknown costs', () => {
  const sums = lineTotals([
    { quantity: 10, unit_price_paise: 20000, unit_cost_paise: 11400 },
    { quantity: 2, unit_price_paise: 50000, unit_cost_paise: null },
  ]);
  assert.deepEqual(sums, {
    quantity: 12,
    total: 300000,
    cost: 114000,
    costPending: true,
  });

  const base = {
    name: 'Test School',
    phone: '9876543210',
    organisation: '',
    title: 'Sports day',
    quantity: '1',
    order_date: '2026-12-09',
    event_date: '',
    next_tournament: '',
    paid: '0',
    status: 'Confirmed',
    notes: '',
  };
  const withItems = orderSchema.parse({
    ...base,
    total: '1', // ignored when lines exist
    cost: '1',
    items: [
      {
        model_code: 'PC-20',
        size_label: 'L',
        quantity: '10',
        unit_cost: '168',
        unit_price: '300',
      },
      { description: 'Custom shield', quantity: '2', unit_cost: '', unit_price: '750' },
    ],
  });
  assert.equal(withItems.total, 450000);
  assert.equal(withItems.cost, 168000);
  assert.equal(withItems.quantity, 12);
  assert.equal(withItems.cost_pending, true);
  assert.equal(withItems.items[1].unit_cost, null);

  // The editor leaves out total/cost when an order has lines.
  const fromEditor = orderSchema.parse({
    ...base,
    items: [{ model_code: 'PC-20', quantity: '25', unit_cost: '240', unit_price: '260' }],
  });
  assert.equal(fromEditor.total, 650000);
  assert.equal(fromEditor.cost_pending, false);

  const legacy = orderSchema.parse({ ...base, total: '500', cost: '300', items: [] });
  assert.equal(legacy.total, 50000);
  assert.equal(legacy.cost_pending, false);

  assert.equal(orderSchema.safeParse({ ...base, items: [] }).success, false);
  assert.equal(
    orderSchema.safeParse({
      ...base,
      items: [{ quantity: '1', unit_price: '10' }],
    }).success,
    false,
    'a line needs a model number or description',
  );
  assert.equal(
    orderSchema.safeParse({
      ...base,
      paid: '999',
      items: [{ model_code: 'X-1', quantity: '1', unit_price: '10', unit_cost: '' }],
    }).success,
    false,
    'paid cannot exceed the computed total',
  );

  const totals = orderTotals([
    {
      total_paise: 100000,
      cost_paise: 70000,
      paid_paise: 0,
      archived: 0,
      status: 'Confirmed',
      cost_pending: 1,
    },
    {
      total_paise: 100000,
      cost_paise: 50000,
      paid_paise: 0,
      archived: 0,
      status: 'Delivered',
      cost_pending: 0,
    },
    {
      total_paise: 999999,
      cost_paise: 0,
      paid_paise: 0,
      archived: 0,
      status: 'Cancelled',
      cost_pending: 0,
    },
  ] as OrderRecord[]);
  assert.equal(totals.revenue, 200000);
  assert.equal(totals.profit, 80000);
  assert.equal(totals.margin, 40);
  assert.equal(totals.costPending, 1);
});

test('order lines are stored with their order in PostgreSQL', async () => {
  const engine = new PGlite();
  const connection = {
    async query(sql: string, args?: unknown[]) {
      const result = await engine.query(sql, args);
      return { rows: result.rows, fields: result.fields, rowCount: result.affectedRows };
    },
    release() {},
  };
  const database = createDatabase({
    query: connection.query,
    connect: async () => connection,
    end: () => engine.close(),
  } as unknown as Pool);
  try {
    await database.batch(schemaStatements);
    await database.batch(schemaStatements); // idempotent on an existing database
    await database.execute(
      "INSERT INTO clients VALUES ('c1', 'Client', '+919999999999', '', 'now')",
    );
    await database.execute(`INSERT INTO orders
      (id, client_id, title, quantity, order_date, total_paise, cost_paise, paid_paise, status, updated_at, created_at, cost_pending)
      VALUES ('o1', 'c1', 'Test', 3, '2026-12-09', 90000, 36000, 0, 'Confirmed', 'now', 'now', 1)`);
    await database.execute(`INSERT INTO order_items(id, order_id, position, model_code,
        size_label, quantity, unit_cost_paise, unit_price_paise)
        VALUES ('i1', 'o1', 0, 'PC-20', 'S', 3, 12000, 30000),
               ('i2', 'o1', 1, 'CUSTOM', '', 1, NULL, 0)`);
    await assert.rejects(
      database.execute(
        "INSERT INTO order_items(id, order_id, position, quantity, unit_price_paise) VALUES ('i3', 'o1', 2, 0, 100)",
      ),
      'quantity must be positive',
    );
    await database.execute("DELETE FROM orders WHERE id = 'o1'");
    assert.equal(
      (await database.execute('SELECT COUNT(*)::int AS n FROM order_items')).rows[0].n,
      0,
      'lines are removed with their order',
    );
  } finally {
    await database.close();
  }
});
