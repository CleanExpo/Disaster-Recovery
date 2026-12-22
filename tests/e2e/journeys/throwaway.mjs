import pg from 'pg';

const MARK = 'Disaster Recovery journeys: throwaway database';

/**
 * The journeys load the app's tables again and drop some, so they run only on a database made for them: an empty one,
 * which this marks with a schema and a comment of its own, or one marked before. Any other is refused with nothing changed.
 *
 * @param {{ query: (sql: string) => Promise<{ rows: any[] }> }} db
 */
export async function throwaway(db) {
  const { rows } = await db.query(
    `SELECT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'journey'
       AND obj_description(oid, 'pg_namespace') = '${MARK}') AS marked, (SELECT count(*)::int
       FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog', 'information_schema')) AS tables`,
  );
  if (rows[0].marked) return;
  if (rows[0].tables > 0)
    throw new Error(
      'This database holds tables and is not the throwaway one. Use an empty database.',
    );
  await db.query('CREATE SCHEMA journey');
  await db.query(`COMMENT ON SCHEMA journey IS '${MARK}'`);
}

if (process.argv[1]?.endsWith('throwaway.mjs')) {
  const db = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    await throwaway(db);
  } finally {
    await db.end();
  }
}
