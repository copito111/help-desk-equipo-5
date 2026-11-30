import pg from 'pg';

const { Pool } = pg;

export function createPool(customOptions = {}) {
  const baseConfig = process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.PGHOST || 'localhost',
        port: Number(process.env.PGPORT || 5432),
        user: process.env.PGUSER || 'postgres',
        password: process.env.PGPASSWORD || 'postgres',
        database: process.env.PGDATABASE || 'helpdesk_db',
      };

  return new Pool({
    ...baseConfig,
    ...customOptions,
  });
}

export let pool = createPool(
  process.env.PGOPTIONS ? { options: process.env.PGOPTIONS } : {}
);

export function setPool(newPool) {
  pool = newPool;
}

export async function query(text, params = []) {
  return pool.query(text, params);
}

export async function getClient() {
  return pool.connect();
}

export async function closePool() {
  await pool.end();
}
