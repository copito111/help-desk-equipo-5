# Sprint 2 · Base de datos PostgreSQL y Backend REST

Carpeta organizada con los entregables de modelado físico en PostgreSQL, migraciones, contrato de API REST y pruebas de integración del **Sprint 2** (línea base `v0.4`).

## Estructura del Sprint 2

| Subcarpeta / Archivo | Contenido |
| --- | --- |
| [Resumen ejecutivo del Sprint 2](../sprint-2.md) | Evidencia de entrega, resultados de pruebas, Newman y experimento de clasificación con IA (`HU-06`). |
| [base-de-datos/modelo-datos-postgresql.md](base-de-datos/modelo-datos-postgresql.md) | Diccionario de datos completo (5 tablas, constraints `CHECK`, 12 índices, trigger, 3 vistas y trazabilidad). |
| [base-de-datos/MER-help-desk-postgresql.png](base-de-datos/MER-help-desk-postgresql.png) | Diagrama Modelo Entidad-Relación (MER) físico en PostgreSQL en alta resolución PNG. |
| [api-y-pruebas/](api-y-pruebas/README.md) | Resumen del contrato REST, endpoints CRUD, seguridad HTTP y verificación en Postman/Newman. |
| [Scripts SQL consolidados (`database/`)](../../database/README.md) | `01_schema_completo.sql`, `02_seed_demo.sql` y `03_queries_verificacion.sql` para `psql` y pgAdmin 4. |
| [Migraciones incrementales](../../server/shared/db/migrations/) | `001_initial_schema.sql`, `002_ai_config.sql` y `003_database_hardening_and_views.sql`. |
