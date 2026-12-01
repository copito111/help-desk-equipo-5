import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pool, closePool } from './pool.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export async function runMigrations(client = null, schema = null) {
  const runner = client || pool;
  if (schema) {
    await runner.query(`CREATE SCHEMA IF NOT EXISTS "${schema}";`);
    await runner.query(`SET search_path TO "${schema}", public;`);
  }

  const migrationsDir = path.join(__dirname, 'migrations');
  const entries = await fs.readdir(migrationsDir);
  const sqlFiles = entries.filter((name) => name.endsWith('.sql')).sort();

  for (const fileName of sqlFiles) {
    const migrationPath = path.join(migrationsDir, fileName);
    const sql = await fs.readFile(migrationPath, 'utf8');
    await runner.query(sql);
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    console.log('Iniciando migración idempotente de base de datos...');
    await runMigrations();
    console.log('Migración completada con éxito.');
  } catch (error) {
    console.error('Error durante la migración:', error);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
}
