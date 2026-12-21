import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { Client } from 'pg';

import { localDatabase } from './isolated-env';

const LEDGER = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../../prisma/migrations/20260423000000_compliance_events/migration.sql',
);

/**
 * Lets one test make the database refuse its own rows (UNI-4216). A row holding a marker listed in journey.outage is
 * refused, so an outage in one test never touches another.
 */
export default async function outageSwitch() {
  const db = new Client({ connectionString: localDatabase() });
  await db.connect();
  try {
    // The compliance ledger is not in schema.prisma, so `db push` never makes it. Use the real migration, with the
    // roles Supabase provides, so a write the live table would refuse is refused here too.
    for (const role of ['anon', 'authenticated', 'service_role']) {
      await db.query(
        `DO $$ BEGIN CREATE ROLE ${role} NOLOGIN; EXCEPTION WHEN duplicate_object THEN NULL; END $$`,
      );
    }
    await db.query('DROP TABLE IF EXISTS compliance_events');
    await db.query(readFileSync(LEDGER, 'utf8'));
    // Its own schema, so loading the app's schema again never sees it.
    await db.query('CREATE SCHEMA IF NOT EXISTS journey');
    await db.query('CREATE TABLE IF NOT EXISTS journey.outage (marker text PRIMARY KEY)');
    await db.query('DELETE FROM journey.outage');
    await db.query(`
      CREATE OR REPLACE FUNCTION journey.refuse() RETURNS trigger LANGUAGE plpgsql AS $$
      BEGIN
        IF EXISTS (SELECT 1 FROM journey.outage WHERE position(marker IN to_jsonb(NEW)::text) > 0) THEN
          RAISE EXCEPTION 'journey outage';
        END IF;
        RETURN NEW;
      END $$`);
    for (const table of ['Enquiry', 'InsuranceClaimAU', 'Booking', 'users']) {
      await db.query(`DROP TRIGGER IF EXISTS journey_refuse ON "${table}"`);
      await db.query(
        `CREATE TRIGGER journey_refuse BEFORE INSERT OR UPDATE ON "${table}" FOR EACH ROW EXECUTE FUNCTION journey.refuse()`,
      );
    }
  } finally {
    await db.end();
  }
}
