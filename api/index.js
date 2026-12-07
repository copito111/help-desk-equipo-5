import { app } from '../server/app.js';
import { query, hasDatabaseConfig } from '../server/shared/db/pool.js';
import { runMigrations } from '../server/shared/db/migrate.js';
import { hashPassword } from '../server/domains/auth/auth.crypto.js';
import { INITIAL_USERS, DEMO_PASSWORD } from '../server/shared/db/seed.js';

let initPromise = null;

/**
 * Provisiona las cuentas demo en despliegues académicos únicamente cuando el operador
 * habilita explícitamente AUTO_SEED_DEMO_ACCOUNTS=true y la tabla usuarios aún no tiene demo.
 */
async function ensureDemoAccountsIfEnabled() {
  if (process.env.AUTO_SEED_DEMO_ACCOUNTS !== 'true') {
    return;
  }

  const existing = await query(
    `SELECT COUNT(*)::INTEGER AS total
     FROM usuarios
     WHERE email = ANY($1::text[])`,
    [INITIAL_USERS.map((u) => u.email.toLowerCase())]
  );
  if ((existing.rows[0]?.total || 0) >= INITIAL_USERS.length) {
    return;
  }

  const passwordHash = await hashPassword(DEMO_PASSWORD);
  for (const user of INITIAL_USERS) {
    await query(
      `INSERT INTO usuarios (nombre, email, password_hash, rol)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING`,
      [user.nombre, user.email.toLowerCase(), passwordHash, user.rol]
    );
  }
}

async function ensureDatabaseReady() {
  if (!initPromise) {
    initPromise = (async () => {
      await runMigrations();
      await ensureDemoAccountsIfEnabled();
    })().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

export default async function handler(req, res) {
  if (!hasDatabaseConfig()) {
    return res.status(503).json({
      mensaje:
        'Base de datos PostgreSQL no configurada en Vercel. Conecta una base PostgreSQL (Neon, Supabase o Vercel Storage) y configura DATABASE_URL en Environment Variables.',
    });
  }

  try {
    await ensureDatabaseReady();
  } catch (err) {
    console.error('[Vercel bootstrap] Error conectando o migrando PostgreSQL:', err?.code || err?.name || 'DB_ERROR');
    return res.status(503).json({
      mensaje:
        'No se pudo conectar con PostgreSQL desde Vercel. Verifica DATABASE_URL / POSTGRES_URL y las credenciales en Environment Variables.',
    });
  }

  return app(req, res);
}
