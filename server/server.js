import { app } from './app.js';
import { closePool } from './db.js';
import { cleanExpiredSessions } from './auth/session.js';

const PORT = Number(process.env.PORT || 3000);
const HOST = process.env.HOST || '127.0.0.1';

// Limpieza inicial de sesiones expiradas
cleanExpiredSessions().catch((err) => {
  console.warn('Advertencia al limpiar sesiones expiradas iniciales:', err.message);
});

// Limpieza periódica cada hora
const cleanupInterval = setInterval(() => {
  cleanExpiredSessions().catch(() => {});
}, 60 * 60 * 1000);

const server = app.listen(PORT, HOST, () => {
  console.log(`Servidor Help Desk con IA ejecutándose en http://${HOST}:${PORT}`);
});

async function shutdown() {
  console.log('\nCerrando servidor y conexiones de base de datos...');
  clearInterval(cleanupInterval);
  server.close(async () => {
    try {
      await closePool();
      console.log('Conexiones cerradas correctamente.');
      process.exit(0);
    } catch (err) {
      console.error('Error al cerrar base de datos:', err);
      process.exit(1);
    }
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
