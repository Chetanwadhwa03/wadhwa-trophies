import { db, initDatabase } from '../lib/db';

async function main() {
  const database = db();
  try {
    await initDatabase();
    console.log('Database ready. Existing records have been preserved.');
  } finally {
    await database.close();
  }
}

main().catch(() => {
  console.error(
    'Database setup failed. Check DATABASE_URL, network access and database permissions. No credentials are printed.',
  );
  process.exitCode = 1;
});
