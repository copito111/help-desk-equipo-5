# Base de datos PostgreSQL · Help Desk con IA (Equipo 5)

Este directorio reúne los scripts SQL consolidados e idempotentes de **PostgreSQL** del proyecto (correspondientes al **Sprint 2 · Base de datos y backend** y actualizados a la línea base **v0.4**).

## Contenido

| Archivo | Propósito |
| --- | --- |
| [01_schema_completo.sql](01_schema_completo.sql) | DDL completo e idempotente: 5 tablas, llaves primarias y foráneas, restricciones `CHECK`, 12 índices optimizados, 2 funciones, 1 trigger (`actualizado_en`), 3 vistas operativas y comentarios de catálogo. |
| [02_seed_demo.sql](02_seed_demo.sql) | Datos ficticios de demostración (3 usuarios demo sin credenciales embebidas, 4 tickets cubriendo todos los estados, historial de eventos y configuración local de IA). **Uso exclusivo en desarrollo/formación (`RNF-07`).** |
| [03_queries_verificacion.sql](03_queries_verificacion.sql) | Consultas listas para comprobar tablas, vistas (`vw_tickets_detalle`, `vw_resumen_cola`, `vw_historial_tickets`), restricciones `CHECK` y ausencia de llaves foráneas sin índice. |

## Relación con las migraciones de la aplicación

El backend en Node.js ejecuta de forma ordenada las migraciones incrementales en [`server/shared/db/migrations/`](../server/shared/db/migrations/):

1. `001_initial_schema.sql` — Tablas base (`usuarios`, `sesiones`, `tickets`, `eventos_ticket`) e índices iniciales.
2. `002_ai_config.sql` — Tabla singleton `configuracion_ia` para proveedor/modelo y clave cifrada de Gemini.
3. `003_database_hardening_and_views.sql` — Restricciones de integridad `CHECK`, cobertura total de índices FK/compuestos/parciales, funciones, trigger `trg_tickets_actualizado_en`, vistas y comentarios de catálogo.

`database/01_schema_completo.sql` consolida las tres migraciones en un único archivo autocontenido para instalación directa en `psql` o **pgAdmin 4**.

## Instalación rápida en PostgreSQL

### Opción A · Mediante scripts de la aplicación (recomendada)

```sh
# 1. Crear la base vacía en PostgreSQL
createdb -U postgres helpdesk_db

# 2. Configurar DATABASE_URL en .env (ver .env.example) y aplicar migraciones
npm run db:migrate

# 3. (Solo desarrollo) Cargar cuentas ficticias con hash scrypt válido
ALLOW_DEV_SEED=true npm run db:seed
```

### Opción B · Directamente con `psql` o pgAdmin 4

```sh
createdb -U postgres helpdesk_db
psql -U postgres -d helpdesk_db -f database/01_schema_completo.sql
psql -U postgres -d helpdesk_db -f database/02_seed_demo.sql
psql -U postgres -d helpdesk_db -f database/03_queries_verificacion.sql
```

> **Nota de seguridad (`RNF-07`):** `02_seed_demo.sql` usa un marcador no iniciable en `password_hash` para evitar almacenar contraseñas o hashes reales en Git. Si deseas iniciar sesión desde la interfaz web en desarrollo, ejecuta `ALLOW_DEV_SEED=true npm run db:seed` para aprovisionar el hash `scrypt` de las cuentas demostrativas.

## Documentación y MER asociados

- [Modelo de datos y diccionario PostgreSQL (Sprint 2)](../docs/sprint-2/base-de-datos/modelo-datos-postgresql.md)
- [MER físico PostgreSQL en PNG](../docs/sprint-2/base-de-datos/MER-help-desk-postgresql.png)
- [MER conceptual/lógico en PNG (Sprint 1)](../docs/sprint-1/diagramas-generales/09-Entidad-relacion.png) y [editable Draw.io](../docs/sprint-1/diagramas-generales/09-Entidad-relacion.drawio)
