# Seguimiento de herramientas y evidencias

La [ficha de contexto](contexto.md), el [SRS](srs.md) y el [backlog](backlog.md) son la referencia en `develop`. Los cambios se promueven por PR a `QA` junto con su evidencia y su estado. Cada resultado indica los criterios comprobados y los pendientes.

| Sprint | Herramientas | Artefactos y trazabilidad |
| --- | --- | --- |
| 1 · Análisis y diseño | ChatGPT, Google AI Studio, Antigravity IDE, Google Stitch, draw.io, Word y GitHub | Línea base v0.4, [42 historias y casos](backlog.md), [42 diagramas individuales](../Entregables/Sprint-1/04-Casos-de-uso-CU-01-a-CU-42.drawio), [entrega en Word](../Entregables/Sprint-1/) y [evidencia de HU-01](evidencia-hu-01.md). |
| 2 · Backend | Antigravity IDE, Google AI Studio, PostgreSQL, Postman y GitHub | [Contrato API](api.md), [colección Postman](../postman/help-desk.postman_collection.json), [resultados de pruebas](sprint-2.md#entrega-y-verificación) y [experimento de clasificación](experimento-ia-hu-06.md). |
| 3 · Frontend | Antigravity IDE, React, Stitch, navegador y GitHub | El [recorrido en React](sprint-3.md#6-recorrido-verificado-en-el-navegador) comprueba el flujo funcional. La [evidencia de HU-01](evidencia-hu-01.md) registra el alcance de la comprobación en Stitch y en la aplicación. |
| 4 · Pruebas y despliegue | Antigravity IDE, navegador, Postman y GitHub | [Verificación local](sprint-4.md#evidencia-de-verificación-y-despliegue-local), [pendientes externos](sprint-4.md#pendientes-que-requieren-intervención-externa), [guía de despliegue](despliegue.md) y [guion de sustentación](sustentacion.md). |

Para cada intervención de IA, registrar herramienta, prompt o tarea, versión de la ficha, historia, resultado incorporado y verificación. Cambiar la ficha y los prompts de las herramientas cuando el equipo apruebe cambios al MVP o encuentre diferencias verificadas.

## Traspaso entre herramientas

Al preparar una tarea en AI Studio, Stitch, draw.io, Word, Antigravity o Postman, usa la versión vigente de la ficha y el identificador de historia o caso. Vincula el resultado a un archivo del repositorio o al recurso original si se mantiene en la herramienta. En el PR a `QA`, indica qué cambió, dónde está la evidencia y qué se verificó en realidad. El repositorio conserva las versiones previas de la ficha y los resultados de los sprints ya documentados.
