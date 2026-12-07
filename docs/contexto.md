# Ficha de contexto y trazabilidad v0.4

Estado de la ficha · base operativa del MVP de formación. La evidencia de HU-01 en AI Studio y Stitch corresponde a la versión v0.1.

```text
Proyecto: Help Desk con IA — Equipo 5
Sprint y versión: diseño Sprint 1 / v0.4
Tecnologías previstas: Node.js, React y PostgreSQL
Historias: HU-01 a HU-42, con un caso CU del mismo número y un diagrama por caso. RF-01 a RF-06 son familias. RF-07 a RF-48 son requisitos detallados y RNF-01 a RNF-12 son requisitos no funcionales. Áreas: registro, sesión, seguimiento, edición, atención y sugerencia de categoría.
Roles: Solicitante y Agente de soporte
Registro: solo el Solicitante con sesión activa registra solicitudes propias
Campos de HU-01: asunto y descripción
Estados: Abierto, En atención, Resuelto y Cancelado
Resultado esperado: confirmación con número de ticket y estado inicial
Función de IA: sugerir una categoría a petición del agente. El agente la confirma o elige otra. El selector manual sigue disponible ante un fallo.
Referencias: docs/srs.md, docs/backlog.md, docs/arquitectura.md y docs/sprint-1.md
Pendiente de validación de campo: canal actual, usuarios reales, campos y autorización para datos de una organización
```

Al pasar una tarea a otra herramienta, copia esta ficha y agrega un objetivo concreto. Usa el mismo ID para relacionar el requisito, el prototipo, el endpoint y la prueba cuando existan.

Los prompts y evidencias de HU-01 están consolidados en el [Sprint 1](sprint-1.md#evidencias-de-hu-01-google-ai-studio-y-google-stitch). El experimento de clasificación de IA está documentado en el [Sprint 2](sprint-2.md#experimento-de-clasificación-con-ia-hu-06). La versión v0.4 desglosa la trazabilidad de los 42 casos y conserva los roles, flujos y permisos del MVP. Los [documentos Word del Sprint 1](sprint-1/) y los [42 diagramas individuales de casos de uso](sprint-1/casos-de-uso/README.md) documentan esa relación.

---

## Seguimiento de herramientas y evidencias por Sprint

La ficha de contexto, el [SRS](srs.md) y el [backlog](backlog.md) son la referencia en `develop`. Los cambios se promueven por PR a `QA` junto con su evidencia y su estado. Cada resultado indica los criterios comprobados y los pendientes.

| Sprint | Herramientas | Artefactos y trazabilidad |
| --- | --- | --- |
| 1 · Análisis y diseño | ChatGPT, Google AI Studio, Antigravity IDE, Google Stitch, draw.io, Word y GitHub | Línea base v1.1, [carpeta Sprint 1](sprint-1/README.md), [SRS con 88 imágenes](srs.md), [42 historias y casos con 84 imágenes](backlog.md), [42 fichas PNG de HU](sprint-1/historias-de-usuario/README.md), [42 diagramas `.drawio` + PNG de CU](sprint-1/casos-de-uso/README.md), [diagramas generales + MER PNG](sprint-1/diagramas-generales/README.md) y [evidencia de HU-01](sprint-1.md#evidencias-de-hu-01-google-ai-studio-y-google-stitch). |
| 2 · Backend | Antigravity IDE, Google AI Studio, PostgreSQL, Postman y GitHub | [Carpeta Sprint 2](sprint-2/README.md), [modelo PostgreSQL y diccionario](sprint-2/base-de-datos/modelo-datos-postgresql.md), [MER físico PNG](sprint-2/base-de-datos/MER-help-desk-postgresql.png), [scripts SQL](../database/README.md), [Contrato API](api.md), [colección Postman](../postman/help-desk.postman_collection.json) y [resultados de pruebas](sprint-2.md#entrega-y-verificación). |
| 3 · Frontend | Antigravity IDE, React, GSAP, Penpot MCP, navegador y GitHub | [Carpeta Sprint 3](sprint-3/README.md), [sistema de diseño y validaciones](sprint-3/diseno-ui/sistema-diseno-y-validaciones.md), [guía Penpot MCP](sprint-3/diseno-ui/penpot-mcp-diseno.md), [capturas reales](sprint-3/evidencias-interfaz/README.md) y [bitácora de IA del Sprint 3](sprint-3.md#7-bitácora-de-ia--sprint-3-y-evolución-modular). |
| 4 · Pruebas y despliegue | Antigravity IDE, navegador, Postman y GitHub | [Carpeta Sprint 4](sprint-4/README.md), [matriz de pruebas](sprint-4/pruebas/matriz-pruebas-y-resultados.md), [guía de despliegue](sprint-4/despliegue/guia-despliegue-y-evidencias.md), [evidencias E2E](sprint-4/evidencias/README.md) y [DOCUMENTACION_IA.md](../DOCUMENTACION_IA.md). |

Para cada intervención de IA, registrar herramienta, prompt o tarea, versión de la ficha, historia, resultado incorporado y verificación. Cambiar la ficha y los prompts de las herramientas cuando el equipo apruebe cambios al MVP o encuentre diferencias verificadas.

---

## Traspaso entre herramientas

Al preparar una tarea en AI Studio, Stitch, draw.io, Word, Antigravity o Postman, usa la versión vigente de la ficha y el identificador de historia o caso. Vincula el resultado a un archivo del repositorio o al recurso original si se mantiene en la herramienta. En el PR a `QA`, indica qué cambió, dónde está la evidencia y qué se verificó en realidad. El repositorio conserva las versiones previas de la ficha y los resultados de los sprints ya documentados.
