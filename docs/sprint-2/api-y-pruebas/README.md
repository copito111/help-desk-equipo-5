# API REST y pruebas de backend · Sprint 2

Resumen operativo del backend en **Node.js + Express 5** conectado a **PostgreSQL** (entregable 5 de `entregables_proyecto_desarrollo_software.md`).

## Artefactos vinculados

- **Contrato completo de API REST:** [docs/api.md](../../api.md) (códigos HTTP, cookies `httpOnly`, CORS, rate limiting, ejemplos JSON de todos los endpoints).
- **Colección Postman / Newman:** [postman/help-desk.postman_collection.json](../../../postman/help-desk.postman_collection.json) (23 solicitudes y 40 aserciones).
- **Suite automatizada en Node.js:** [tests/backend.test.js](../../../tests/backend.test.js) (52 pruebas contra esquema aislado en PostgreSQL 18) y [tests/validation.test.js](../../../tests/validation.test.js) (10 pruebas unitarias de validaciones).

## Cobertura de endpoints por dominio

| Dominio | Rutas principales | Requisitos |
| --- | --- | --- |
| Salud | `GET /api/health` | `RNF-05`, `RNF-10` |
| Autenticación y registro | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout` | `HU-02`, `HU-12..HU-18`, `RNF-01` |
| Tickets (CRUD y ciclo de vida) | `GET /api/tickets`, `POST /api/tickets`, `GET /api/tickets/:id`, `PATCH /api/tickets/:id`, `DELETE /api/tickets/:id`, `POST /api/tickets/:id/tomar`, `PATCH /api/tickets/:id/categoria`, `POST /api/tickets/:id/resolver` | `HU-01`, `HU-03..HU-05`, `HU-07..HU-35`, `HU-42` |
| Inteligencia Artificial | `POST /api/tickets/:id/sugerencia`, `GET/PUT /api/ai/config`, `DELETE /api/ai/config/key`, `POST /api/ai/config/models`, `POST /api/ai/config/test`, `POST /api/ai/assistant` | `HU-06`, `HU-36..HU-41`, `RNF-04`, `RNF-07` |
