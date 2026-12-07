import pg from 'pg';

const { Pool } = pg;

export function getConnectionString() {
  return (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    process.env.POSTGRES_URL_NON_POOLING ||
    ''
  ).trim();
}

export function hasDatabaseConfig() {
  return Boolean(getConnectionString() || process.env.PGHOST);
}

function shouldUseSsl(connectionString) {
  if (process.env.PGSSL === 'false') return false;
  if (process.env.PGSSL === 'true') return true;
  if (!connectionString) return false;

  try {
    const parsed = new URL(connectionString);
    const host = (parsed.hostname || '').toLowerCase();
    const isLocalHost =
      host === 'localhost' || host === '127.0.0.1' || host === '::1';
    if (isLocalHost) {
      return parsed.searchParams.get('sslmode') === 'require';
    }
    return true;
  } catch {
    return /sslmode=(require|verify-ca|verify-full)/i.test(connectionString);
  }
}

export function createPool(customOptions = {}) {
  const connectionString = getConnectionString();
  const baseConfig = connectionString
    ? {
        connectionString,
        ...(shouldUseSsl(connectionString)
          ? { ssl: { rejectUnauthorized: false } }
          : {}),
      }
    : {
        host: process.env.PGHOST || 'localhost',
        port: Number(process.env.PGPORT || 5432),
        user: process.env.PGUSER || 'postgres',
        password: process.env.PGPASSWORD || 'postgres',
        database: process.env.PGDATABASE || 'helpdesk_db',
      };

  const serverlessDefaults = process.env.VERCEL
    ? {
        max: 5,
        idleTimeoutMillis: 10000,
        connectionTimeoutMillis: 8000,
      }
    : {};

  return new Pool({
    ...serverlessDefaults,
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

/**
 * Ejecuta una función dentro de una transacción PostgreSQL segura (BEGIN / COMMIT / ROLLBACK).
 * @template T
 * @param {(client: import('pg').PoolClient) => Promise<T>} callback
 * @returns {Promise<T>}
 */
export async function withTransaction(callback) {
  const client = await getClient();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
