# Help Desk con IA · Equipo 5

Proyecto de formación de Camilo Andrés Tamayo Durán. El MVP se planifica en cuatro sprints semanales con Node.js, React y PostgreSQL.

| Sprint | Trabajo | Entregable de cierre |
| --- | --- | --- |
| 1 | Problema, usuarios, requisitos, backlog, arquitectura, modelo de datos, diagramas y prototipo | SRS, Product Backlog, modelo entidad-relación, diagramas de casos de uso y de clases, y prototipo revisados |
| 2 | Base de datos, API REST, autenticación, permisos y CRUD | Backend y base de datos con endpoints documentados y comprobados en Postman |
| 3 | Interfaz responsive en React, validaciones e integración | Aplicación integrada con pruebas de los flujos principales |
| 4 | Pruebas funcionales, de integración y de usabilidad, correcciones y despliegue | MVP desplegado, documentación, historial de GitHub, bitácora de IA y sustentación |

## Entregables del Sprint 1 en Word

Abre `Entregables/Sprint-1` en el explorador de Antigravity. La revisión v0.4 incluye los tres Word con portada y los 42 diagramas editables por caso.

- [01 · SRS con 42 requisitos detallados, 12 no funcionales y auditoría de los cuatro sprints](Entregables/Sprint-1/01-SRS.docx)
- [02 · Product Backlog con 42 historias y 42 casos ilustrados](Entregables/Sprint-1/02-Backlog-y-casos-de-uso.docx)
- [03 · Diseño técnico, prototipo y matriz de evidencias](Entregables/Sprint-1/03-Diseno-y-evidencias.docx)
- [04 · Los 42 casos editables en draw.io](Entregables/Sprint-1/04-Casos-de-uso-CU-01-a-CU-42.drawio)
- [Diagramas editables de arquitectura y modelos](docs/sprint-1/diagramas-help-desk.drawio) y [expediente histórico v0.3](docs/sprint-1/expediente-tecnico-sprint-1.docx).

## Referencias técnicas

El explorador de Antigravity oculta los Markdown de `docs/`. Puedes abrir estas referencias desde el índice o por su ruta.

- [SRS](docs/srs.md), [backlog](docs/backlog.md) y [arquitectura](docs/arquitectura.md).
- [Sprint 1](docs/sprint-1.md), [Sprint 2](docs/sprint-2.md), [Sprint 3](docs/sprint-3.md) y [Sprint 4](docs/sprint-4.md).
- [Ficha de contexto](docs/contexto.md) y [seguimiento de herramientas y evidencias](docs/herramientas.md). La ficha vincula Antigravity, ChatGPT, AI Studio, Stitch y Postman con el backlog.
- [AGENTS.md](AGENTS.md) contiene las instrucciones persistentes del proyecto para el agente del IDE.

## Ejecutar la aplicación integrada

Prepara una base PostgreSQL propia y copia `.env.example` a `.env` en un checkout nuevo. Configura `DATABASE_URL` con la conexión local. En desarrollo, el sembrado de cuentas ficticias requiere `ALLOW_DEV_SEED=true`.

```sh
npm ci
npm run db:migrate
npm run db:seed
npm run build
npm start
```

Abre la URL del proceso local. La configuración de ejemplo utiliza `http://127.0.0.1:3000`. Consulta la [guía de despliegue](docs/despliegue.md) y el [guion de sustentación](docs/sustentacion.md).

## Flujo de ramas

| Rama | Uso |
| --- | --- |
| `develop` | Integrar el trabajo diario del equipo y las correcciones que se detecten en pruebas. |
| `QA` | Recibir por pull request los cambios de `develop` que estén listos para probar. Validar los criterios del sprint y guardar la evidencia. Si aparece un fallo, corregirlo en `develop` y volver a pasar el cambio a `QA`. |
| `main` | Conservar la base del proyecto y recibir la entrega final mediante un pull request desde `QA`. |

El recorrido de cada entrega es `develop → QA`. Al terminar las cuatro semanas, comprobar los criterios de cierre de los cuatro sprints y hacer el último pase de `develop` a `QA`. Con el MVP verificado, abrir el PR final `QA → main`, revisar la evidencia de pruebas y fusionar la entrega. Conservar las tres ramas después del merge.

## Primer mensaje para el agente de Antigravity

```text
Lee AGENTS.md, docs/contexto.md y docs/sprint-1.md. Trabajemos solo la historia HU-01 del Sprint 1. Haz una revisión breve de su problema, rol y criterios de aceptación. Muéstrame hasta tres observaciones verificables y proponme el cambio más pequeño que debería revisar con el equipo. Limita el trabajo a leer esos archivos y responder en el chat.
```
