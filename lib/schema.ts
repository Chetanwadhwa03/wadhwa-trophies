// Idempotent PostgreSQL setup. ISO date strings preserve the existing CRM interface.
export const schemaStatements = [
  `CREATE TABLE IF NOT EXISTS clients (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL UNIQUE,
    organisation TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY, client_id TEXT NOT NULL REFERENCES clients(id),
    title TEXT NOT NULL, quantity INTEGER NOT NULL CHECK(quantity > 0),
    order_date TEXT NOT NULL, event_date TEXT, next_tournament TEXT,
    followup_done INTEGER NOT NULL DEFAULT 0 CHECK(followup_done IN (0, 1)),
    total_paise BIGINT NOT NULL CHECK(total_paise BETWEEN 0 AND 99999999999),
    cost_paise BIGINT NOT NULL CHECK(cost_paise BETWEEN 0 AND 99999999999),
    paid_paise BIGINT NOT NULL CHECK(paid_paise >= 0 AND paid_paise <= total_paise),
    status TEXT NOT NULL CHECK(status IN ('Confirmed','Designing','Production','Ready','Delivered','Cancelled')),
    notes TEXT NOT NULL DEFAULT '',
    archived INTEGER NOT NULL DEFAULT 0 CHECK(archived IN (0, 1)),
    version INTEGER NOT NULL DEFAULT 1, updated_at TEXT NOT NULL, created_at TEXT NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS orders_date_idx ON orders(order_date)',
  'CREATE INDEX IF NOT EXISTS orders_tournament_idx ON orders(next_tournament)',
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY, expires_at BIGINT NOT NULL, credential_version TEXT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS login_limits (
    bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, reset_at BIGINT NOT NULL
  )`,
  // ---- Line items inside an order ----
  // Each line has its own cost and selling price per piece. unit_cost_paise is NULL
  // when the cost is not known yet; the order is then marked cost_pending.
  `CREATE TABLE IF NOT EXISTS order_items (
    id TEXT PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    position INTEGER NOT NULL,
    model_code TEXT NOT NULL DEFAULT '',
    size_label TEXT NOT NULL DEFAULT '', description TEXT NOT NULL DEFAULT '',
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    unit_cost_paise BIGINT CHECK(unit_cost_paise BETWEEN 0 AND 99999999999),
    unit_price_paise BIGINT NOT NULL CHECK(unit_price_paise BETWEEN 0 AND 99999999999)
  )`,
  'CREATE INDEX IF NOT EXISTS order_items_order_idx ON order_items(order_id)',
  // 1 when at least one line's cost is still unknown, so profit is provisional.
  'ALTER TABLE orders ADD COLUMN IF NOT EXISTS cost_pending INTEGER NOT NULL DEFAULT 0',
];
