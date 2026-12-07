# Guía de despliegue, credenciales de prueba y verificación · Sprint 4

Documentación de entrega correspondiente al apartado **9. Aplicación desplegada y funcional** (`entregables_proyecto_desarrollo_software.md`).

---

## 1. Estado real del despliegue

- **Entorno verificado en operación:** Despliegue integrado local (`http://127.0.0.1:3000`) y adaptador serverless listo para **Vercel** (`https://help-desk-equipo-5.vercel.app`) mediante [`vercel.json`](../../../vercel.json) y [`api/index.js`](../../../api/index.js).
- **Despliegue en Vercel + PostgreSQL cloud (Neon / Supabase / Vercel Storage):**
  1. En el proyecto de Vercel (**Storage → Create Database → Neon / Postgres**), crear o conectar una base PostgreSQL (esto inyecta automáticamente `DATABASE_URL` / `POSTGRES_URL`).
  2. En **Settings → Environment Variables** verificar:
     - `DATABASE_URL` (o `POSTGRES_URL`) con SSL habilitado automáticamente para hosts remotos.
     - `ALLOWED_ORIGIN=https://help-desk-equipo-5.vercel.app` (el middleware también permite el mismo origen HTTPS de Vercel).
     - `AI_PROVIDER=local` (o `gemini` con `GEMINI_API_KEY` y `AI_CONFIG_SECRET` de 64 hex).
     - *(Opcional solo para demostración académica)* `AUTO_SEED_DEMO_ACCOUNTS=true` para aprovisionar automáticamente las 3 cuentas demo en el primer arranque en frío.
  3. Al hacer push a `main`, Vercel compila `dist/`, despliega `/api/*` en `api/index.js` y ejecuta las migraciones `001`–`003` automáticamente en el primer arranque.
  4. Comprobar `https://help-desk-equipo-5.vercel.app/api/health` (`200 OK`).

---

## 2. Pasos reproducibles de despliegue

### Requisitos previos
- Node.js `>= 22.12` y npm
- PostgreSQL `16+` / `18+`

### Instalación y arranque unificado

```sh
# 1. Instalar dependencias exactas
npm ci

# 2. Configurar variables de entorno fuera de Git (copiar .env.example a .env)
#    Ajustar DATABASE_URL (ej. postgresql://postgres:CLAVE@127.0.0.1:5432/helpdesk_db)
#    Para producción: NODE_ENV=production, ALLOWED_ORIGIN=https://tu-dominio, AI_CONFIG_SECRET=<64 hex>

# 3. Aplicar migraciones idempotentes (001, 002 y 003)
npm run db:migrate

# 4. (Solo desarrollo / demostración) Aprovisionar cuentas ficticias
ALLOW_DEV_SEED=true npm run db:seed

# 5. Compilar el cliente React (dist/) e iniciar servidor unificado
npm run build
npm start
```

> Alternativamente, el esquema completo de base de datos puede instalarse desde `psql` o **pgAdmin 4** ejecutando los scripts en [`database/`](../../../database/README.md).

---

## 3. Credenciales ficticias de demostración

Aprovisionadas exclusivamente en entornos no productivos (`ALLOW_DEV_SEED=true npm run db:seed`, bloqueado si `NODE_ENV=production`):

| Rol | Correo electrónico | Contraseña demo | Capacidades principales |
| --- | --- | --- | --- |
| **Solicitante** | `solicitante@helpdesk.test` | `DemoPass123!` | Crear ticket (`HU-01`), listar/filtrar propios (`HU-03`), editar y cancelar en `Abierto` (`HU-04`). |
| **Agente de soporte** | `agente@helpdesk.test` | `DemoPass123!` | Ver cola global, tomar ticket (`HU-05`), pedir sugerencia IA y confirmar categoría (`HU-06`), resolver y administrar Gemini. |
| **Agente secundario** | `agente2@helpdesk.test` | `DemoPass123!` | Comprobar aislamiento de tickets ya asignados a otro agente (`HU-31`, `HU-34`). |

---

## 4. Instrucciones breves para evaluación

1. Abrir `http://127.0.0.1:3000` (o la URL desplegada). Comprobar la **portada principal** con navegación superior, banner hero e imágenes con desplazamiento.
2. Pulsar **Crear cuenta** (o **Iniciar sesión → Crear cuenta**) para registrar un perfil nuevo de Solicitante con validaciones en vivo (`nombre`, `email`, `password` robusta y `confirmPassword`) y comprobar el acceso automático, o utilizar los botones rápidos de demostración en **Iniciar sesión**.
3. En **Nueva solicitud**, probar el envío con descripción vacía (`CA-02` conserva el asunto) y luego completar ambos campos para obtener el número `HD-XXXX` en estado `Abierto` (`CA-01`).
4. Abrir **Mis solicitudes**, revisar el detalle/historial y cerrar sesión.
5. Ingresar como **Agente** (`agente@helpdesk.test`), abrir el ticket desde **Cola de tickets**, pulsar **Tomar ticket**, probar **Sugerir categoría con IA**, confirmar manualmente la categoría y marcar el ticket como **Resuelto**.
6. Comprobar `/api/health` (`200 OK`) y el diseño responsive en escritorio y móvil (`390×844`) en tema claro y oscuro.

---

## 5. Evidencias visuales

Consulta las capturas reales verificadas en:
- [docs/sprint-3/evidencias-interfaz/](../../sprint-3/evidencias-interfaz/README.md)
- [docs/sprint-4/evidencias/](../evidencias/README.md)
