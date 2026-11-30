# Guía de instalación y despliegue

## Preparación

El proyecto requiere Node.js 22.12 o posterior, npm y PostgreSQL. Crea una base vacía y una cuenta de base de datos con permisos sobre el esquema del Help Desk. El ejemplo de entorno incluye las variables del servidor. Configura `.env` de forma local o usa el gestor de secretos del servidor.

```sh
npm ci
npm run db:migrate
npm run build
npm start
```

La API y la interfaz comparten origen. Comprueba `/api/health` en el mismo host que sirve la interfaz. En un entorno externo configura `NODE_ENV=production`, `DATABASE_URL` y `ALLOWED_ORIGIN` con la URL pública exacta en HTTPS. Solo si el proxy debe comunicarse con el proceso desde otra interfaz, configura `HOST` para escuchar en la interfaz correspondiente. Usa `PORT` para el puerto interno.

## Demostración local

Para cargar los usuarios ficticios, habilita `ALLOW_DEV_SEED=true` en desarrollo, configura una contraseña de demostración en `DEMO_PASSWORD` y ejecuta `npm run db:seed`. El sembrado debe hacerse en una base dedicada al proyecto. Las cuentas de prueba y los ejemplos de HU-01 están documentados en la [API](api.md).

## Sugerencia de categoría

Con `AI_PROVIDER=local` la demostración usa reglas locales con datos ficticios. Para probar el proveedor real en un entorno autorizado, configura `AI_PROVIDER=gemini`, `GEMINI_MODEL` y `GEMINI_API_KEY` del lado del servidor. Los tickets del ejercicio deben contener texto ficticio. Comprueba además que puedes elegir una categoría sin sugerencia.

Registra en el [Sprint 4](sprint-4.md) la URL del entorno que realmente se validó, los identificadores de las pruebas y la fecha. Conserva la promoción a `main` para el PR final.
