import { Pool, type PoolClient, type QueryResult } from 'pg';
import { schemaStatements } from './schema';

type Statement = string | { sql: string; args?: unknown[] };

// Native PostgreSQL parameters keep user values separate from SQL.
function executor(connection: Pool | PoolClient) {
  return async (statement: Statement) => {
    const query = typeof statement === 'string' ? { sql: statement } : statement;
    const result: QueryResult = await connection.query(query.sql, query.args);
    return {
      rows: result.rows,
      columns: result.fields.map((field) => field.name),
      rowsAffected: result.rowCount ?? 0,
    };
  };
}

export function createDatabase(pool: Pool) {
  const execute = executor(pool);
  async function transaction() {
    const connection = await pool.connect();
    try {
      await connection.query('BEGIN');
    } catch (error) {
      connection.release();
      throw error;
    }
    return {
      execute: executor(connection),
      commit: () => connection.query('COMMIT'),
      rollback: () => connection.query('ROLLBACK'),
      close: () => connection.release(),
    };
  }
  return {
    execute,
    transaction,
    async batch(statements: Statement[]) {
      const tx = await transaction();
      try {
        for (const statement of statements) await tx.execute(statement);
        await tx.commit();
      } catch (error) {
        await tx.rollback();
        throw error;
      } finally {
        tx.close();
      }
    },
    close: () => pool.end(),
  };
}

let client: ReturnType<typeof createDatabase> | undefined;

export function db() {
  if (!client) {
    const url = process.env.DATABASE_URL;
    if (!url || !/^postgres(ql)?:\/\//.test(url)) {
      throw new Error('Set DATABASE_URL to your Neon PostgreSQL connection string.');
    }
    const pool = new Pool({
      connectionString: url,
      max: 3,
      idleTimeoutMillis: 10000,
      connectionTimeoutMillis: 10000,
      allowExitOnIdle: true,
      statement_timeout: 15000,
      idle_in_transaction_session_timeout: 15000,
    });
    pool.on('error', () => console.error('An idle database connection was closed.'));
    client = createDatabase(pool);
  }
  return client;
}

export async function initDatabase() {
  await db().batch(schemaStatements);
}
