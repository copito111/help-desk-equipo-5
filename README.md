# Help Desk con IA · Equipo 5

Proyecto de formación de Camilo Andrés Tamayo Durán. El MVP se planifica en cuatro sprints semanales con Node.js, React y PostgreSQL.

| Sprint | Trabajo | Entregable de cierre |
| --- | --- | --- |
| 1 | Problema, usuarios, requisitos, backlog, arquitectura, modelo de datos, diagramas y prototipo | SRS, Product Backlog, modelo entidad-relación, diagramas de casos de uso y de clases, y prototipo revisados |
| 2 | Base de datos, API REST, autenticación, permisos y CRUD | Backend y base de datos con endpoints documentados y comprobados en Postman |
| 3 | Interfaz responsive en React, validaciones e integración | Aplicación integrada con pruebas de los flujos principales |
| 4 | Pruebas funcionales, de integración y de usabilidad, correcciones y despliegue | MVP desplegado, documentación, historial de GitHub, bitácora de IA y sustentación |

## Trabajo actual

- [Inicio del Sprint 1](docs/sprint-1.md) contiene el borrador del problema, la primera historia y sus criterios de aceptación.
- [Ficha de contexto](docs/contexto.md) contiene el bloque que se comparte entre Antigravity, ChatGPT, AI Studio y Stitch. El número de versión cambia cuando se actualizan las decisiones del equipo.
- [AGENTS.md](AGENTS.md) contiene las instrucciones persistentes del proyecto para el agente del IDE.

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
