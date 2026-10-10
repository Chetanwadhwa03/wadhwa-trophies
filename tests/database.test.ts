import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import type { Pool } from 'pg';
import { createDatabase } from '../lib/db';
import { schemaStatements } from '../lib/schema';

test('PostgreSQL schema and adapter preserve orders, constraints, rollback and sessions', async () => {
  // PGlite runs the PostgreSQL engine locally; no production credentials or data are used.
  const engine = new PGlite();
  let releases = 0;
  const connection = {
    async query(sql: string, args?: unknown[]) {
      const result = await engine.query(sql, args);
      return { rows: result.rows, fields: result.fields, rowCount: result.affectedRows };
    },
    release() {
      releases++;
    },
  };
  const database = createDatabase({
    query: connection.query,
    connect: async () => connection,
    end: () => engine.close(),
  } as unknown as Pool);
  try {
    await database.batch(schemaStatements);
    await database.batch(schemaStatements);
    await database.execute({
      sql: 'INSERT INTO clients VALUES ($1, $2, $3, $4, $5)',
      args: ['client-1', "Test O'Neil", '+919876543210', '', '2026-10-10'],
    });
    await database.execute(`INSERT INTO orders
      (id, client_id, title, quantity, order_date, total_paise, cost_paise, paid_paise, status, updated_at, created_at)
      VALUES ('order-1', 'client-1', 'Test cup', 1, '2026-10-10', 5000000000, 5000, 2000, 'Confirmed', 'now', 'now')`);
    await assert.rejects(
      database.execute("UPDATE orders SET paid_paise = 6000000000 WHERE id = 'order-1'"),
    );
    await assert.rejects(
      database.execute("UPDATE orders SET client_id = 'missing' WHERE id = 'order-1'"),
    );
    const tx = await database.transaction();
    await tx.execute("UPDATE orders SET title = 'Temporary' WHERE id = 'order-1'");
    await tx.rollback();
    tx.close();
    const result = await database.execute(
      "SELECT title, total_paise FROM orders WHERE id = 'order-1'",
    );
    assert.equal(result.rows[0].title, 'Test cup');
    assert.equal(Number(result.rows[0].total_paise), 5000000000);
    assert.deepEqual(result.columns, ['title', 'total_paise']);
    const stale = await database.execute(
      "UPDATE orders SET version = version + 1 WHERE id = 'order-1' AND version = 99",
    );
    assert.equal(stale.rowsAffected, 0);
    await assert.rejects(
      database.batch([
        "UPDATE orders SET title = 'Failed batch' WHERE id = 'order-1'",
        "UPDATE orders SET paid_paise = -1 WHERE id = 'order-1'",
      ]),
    );
    assert.equal(
      (await database.execute('SELECT title FROM orders')).rows[0].title,
      'Test cup',
    );
    const expiry = Date.now() + 28800000;
    await database.execute({
      sql: 'INSERT INTO sessions VALUES ($1, $2, $3)',
      args: ['test-digest', expiry, 'test-version'],
    });
    assert.equal(
      Number(
        (await database.execute('SELECT expires_at FROM sessions')).rows[0].expires_at,
      ),
      expiry,
    );
    const successful = await database.transaction();
    await successful.execute(
      "UPDATE orders SET title = 'Updated cup', version = version + 1 WHERE id = 'order-1'",
    );
    await successful.commit();
    successful.close();
    assert.equal(
      (await database.execute('SELECT title FROM orders')).rows[0].title,
      'Updated cup',
    );
    assert.equal(releases, 5);
  } finally {
    await database.close();
  }
});
