# Entregables del Sprint 2 · Base de datos y Backend

Documentación técnica y artefactos verificables del **Sprint 2** (línea base v0.4), alineados con los requisitos `RF-01` a `RF-48` y `RNF-01` a `RNF-12`.

| Entregable | Archivo / Ubicación | Descripción |
| --- | --- | --- |
| **Resumen del Sprint 2** | [docs/sprint-2.md](../sprint-2.md) | Evidencias de entrega, pruebas automatizadas, Postman/Newman y experimento de IA (`HU-06`). |
| **Modelo de datos PostgreSQL** | [modelo-datos-postgresql.md](modelo-datos-postgresql.md) | Diccionario completo de las 5 tablas, llaves, reglas `CHECK`, 12 índices, trigger, vistas y trazabilidad. |
| **Diagrama MER en PNG** | [MER-help-desk-postgresql.png](MER-help-desk-postgresql.png) | Modelo Entidad-Relación físico en PostgreSQL en formato PNG de alta resolución. |
| **Scripts SQL PostgreSQL** | [database/README.md](../../database/README.md) | Esquema consolidado (`01_schema_completo.sql`), datos demo (`02_seed_demo.sql`) y consultas de verificación (`03_queries_verificacion.sql`). |
| **Migraciones incrementales** | [server/shared/db/migrations/](../../server/shared/db/migrations/) | Migraciones ejecutadas por `npm run db:migrate` (`001`, `002` y `003`). |
| **Contrato API REST** | [docs/api.md](../api.md) | Endpoints, códigos HTTP, autenticación por cookie `httpOnly` y ejemplos JSON. |
| **Colección Postman** | [help-desk.postman_collection.json](../../postman/help-desk.postman_collection.json) | 23 solicitudes y 40 aserciones verificables con Postman o Newman. |
