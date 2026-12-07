# Help Desk con IA · Equipo 5

Proyecto de formación de **Camilo Andrés Tamayo Durán**. Sistema integral de Mesa de Ayuda con Inteligencia Artificial planificado y ejecutado en **cuatro sprints semanales** con **Node.js, Express 5, React 19 y PostgreSQL 18**.

| Sprint | Trabajo | Carpeta de entregables | Resumen |
| --- | --- | --- | --- |
| **Sprint 1** | Problema, usuarios, requisitos (`RF-01..RF-48`, `RNF-01..RNF-12`), backlog (42 HU/CU), arquitectura, MER, diagramas y prototipo | [docs/sprint-1/](docs/sprint-1/README.md) | [docs/sprint-1.md](docs/sprint-1.md) |
| **Sprint 2** | Base de datos PostgreSQL (5 tablas, 12 índices, trigger, 3 vistas), MER PNG, API REST, autenticación `httpOnly`, permisos y CRUD | [docs/sprint-2/](docs/sprint-2/README.md) | [docs/sprint-2.md](docs/sprint-2.md) |
| **Sprint 3** | Portada principal con banner y parallax GSAP, navegación superior por módulos, acceso con **Iniciar sesión / Crear cuenta** y validaciones estrictas, tema claro/oscuro, Penpot MCP e integración React | [docs/sprint-3/](docs/sprint-3/README.md) | [docs/sprint-3.md](docs/sprint-3.md) |
| **Sprint 4** | Matriz de pruebas funcionales/integración (**62 pruebas automatizadas**), evidencias E2E en escritorio/móvil, despliegue y sustentación | [docs/sprint-4/](docs/sprint-4/README.md) | [docs/sprint-4.md](docs/sprint-4.md) |

---

## Documentación principal y trazabilidad de entregas

- **[Documentación del uso de Inteligencia Artificial (DOCUMENTACION_IA.md)](DOCUMENTACION_IA.md):** Bitácora completa con fechas, herramientas, prompts sanitizados, resultados aceptados/modificados/descartados, errores corregidos, reflexión y matriz de cumplimiento de entregables.
- **Especificaciones técnicas (v1.1):** [SRS con 88 imágenes (42 HU + 42 CU + 4 generales)](docs/srs.md) · [Product Backlog con 84 imágenes (42 HU + 42 CU)](docs/backlog.md) · [Word SRS](docs/sprint-1/01-SRS.docx) · [Word Backlog](docs/sprint-1/02-Backlog-y-casos-de-uso.docx) · [Word Diseño y evidencias](docs/sprint-1/03-Diseno-y-evidencias.docx) · [Arquitectura y modelos](docs/arquitectura.md) · [API REST y contratos](docs/api.md) · [Ficha de contexto](docs/contexto.md).
- **Colecciones visuales del Sprint 1:** [42 fichas de Historias de Usuario en PNG](docs/sprint-1/historias-de-usuario/README.md) · [42 diagramas de Casos de Uso (`.drawio` + PNG)](docs/sprint-1/casos-de-uso/README.md) · [Diagramas generales (`.drawio` + PNG)](docs/sprint-1/diagramas-generales/README.md).
- **Base de datos PostgreSQL:** [Scripts consolidados (`database/`)](database/README.md) · [Diccionario de datos PostgreSQL](docs/sprint-2/base-de-datos/modelo-datos-postgresql.md) · [Diagrama MER físico en PNG](docs/sprint-2/base-de-datos/MER-help-desk-postgresql.png).
- **Diseño UI y Penpot MCP:** [Sistema de diseño y validaciones](docs/sprint-3/diseno-ui/sistema-diseno-y-validaciones.md) · [Guía Penpot MCP](docs/sprint-3/diseno-ui/penpot-mcp-diseno.md) · [Galería de pantallas reales](docs/sprint-3/evidencias-interfaz/README.md).
- **Pruebas y despliegue:** [Matriz de pruebas y errores corregidos](docs/sprint-4/pruebas/matriz-pruebas-y-resultados.md) · [Guía de despliegue y credenciales demo](docs/sprint-4/despliegue/guia-despliegue-y-evidencias.md) · [Colección Postman](postman/help-desk.postman_collection.json).
- **Instrucciones del agente del IDE:** [AGENTS.md](AGENTS.md).

---

## Ejecutar la aplicación integrada

Prepara una base vacía en PostgreSQL (`helpdesk_db`) y copia `.env.example` a `.env` configurando `DATABASE_URL` (puerto estándar `5432`). En desarrollo, el sembrado de cuentas ficticias requiere `ALLOW_DEV_SEED=true`.

```sh
npm ci
npm run db:migrate
ALLOW_DEV_SEED=true npm run db:seed
npm run build
npm start
```

Abre `http://127.0.0.1:3000` en tu navegador (puedes ingresar con las cuentas demo o registrar una nueva cuenta de Solicitante desde **Crear cuenta**). Para ejecutar todas las pruebas automatizadas (**62 pruebas**: 52 contra PostgreSQL y 10 unitarias de validaciones):

```sh
npm test
```

Consulta la [guía de despliegue y evaluación](docs/sprint-4/despliegue/guia-despliegue-y-evidencias.md) y el [guion de sustentación](docs/sprint-4.md#guion-de-sustentación-y-cambio-en-vivo).

---

## Flujo de ramas y versiones

| Rama | Uso |
| --- | --- |
| `develop` | Integrar el trabajo diario del equipo y las correcciones que se detecten en pruebas. |
| `QA` | Recibir por pull request los cambios de `develop` listos para probar, validar criterios y guardar evidencias. |
| `main` | Conservar la entrega verificada mediante el PR final desde `QA` y servir como portada principal del repositorio. |

**Trazabilidad de releases:** `v0.3.0` (línea base QA PR #11) → `v0.4.0` (consolidación PostgreSQL y MER en PNG) → `v1.0.0` (rediseño frontend, carpetas Sprints 1–4, Penpot MCP, `DOCUMENTACION_IA.md` y promoción `QA → main`) → `v1.1.0` (SRS, Backlog y Diseño con 42 imágenes HU + 42 diagramas PNG de CU) → `v1.2.0` (registro público de cuentas Solicitante `POST /api/auth/register` con validaciones estrictas, rate limiting y **62/62 pruebas**).

## Primer mensaje para el agente de Antigravity

```text
Lee AGENTS.md, docs/contexto.md y docs/sprint-1.md. Trabajemos solo la historia HU-01 del Sprint 1. Haz una revisión breve de su problema, rol y criterios de aceptación. Muéstrame hasta tres observaciones verificables y proponme el cambio más pequeño que debería revisar con el equipo. Limita el trabajo a leer esos archivos y responder en el chat.
```
