import { pool, closePool } from './pool.js';
import { hashPassword } from '../../domains/auth/auth.crypto.js';

export const DEMO_PASSWORD = process.env.DEMO_PASSWORD || 'DemoPass123!';

export const INITIAL_USERS = [
  {
    nombre: 'Carlos Solicitante (Demo)',
    email: 'solicitante@helpdesk.test',
    rol: 'solicitante',
  },
  {
    nombre: 'Ana Agente (Demo)',
    email: 'agente@helpdesk.test',
    rol: 'agente',
  },
  {
    nombre: 'David Soporte (Demo)',
    email: 'agente2@helpdesk.test',
    rol: 'agente',
  },
];

/**
 * Inserta o actualiza las cuentas de prueba con contraseña demostrativa explícita.
 * Bloqueado estrictamente en producción sin excepciones.
 */
export async function seedDatabase(client = null) {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('El sembrado de datos de prueba está estrictamente bloqueado en entorno de producción.');
  }

  const executor = client || pool;
  const passwordHash = await hashPassword(DEMO_PASSWORD);

  for (const user of INITIAL_USERS) {
    await executor.query(
      `INSERT INTO usuarios (nombre, email, password_hash, rol)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO UPDATE
       SET nombre = EXCLUDED.nombre,
           password_hash = EXCLUDED.password_hash,
           rol = EXCLUDED.rol`,
      [user.nombre, user.email.toLowerCase(), passwordHash, user.rol]
    );
  }

  return { totalUsuarios: INITIAL_USERS.length };
}

if (process.argv[1] && process.argv[1].endsWith('seed.js')) {
  try {
    const isAllowed = process.env.ALLOW_DEV_SEED === 'true' || process.env.NODE_ENV === 'test';
    if (!isAllowed) {
      throw new Error(
        'El sembrado por CLI requiere configurar explícitamente ALLOW_DEV_SEED=true o NODE_ENV=test fuera de producción.'
      );
    }

    console.log('Iniciando sembrado de datos ficticios para desarrollo...');
    const info = await seedDatabase();
    console.log(`Sembrado completado: ${info.totalUsuarios} usuarios aprovisionados.`);
  } catch (error) {
    console.error('Error durante el sembrado:', error.message);
    process.exitCode = 1;
  } finally {
    await closePool();
  }
}
