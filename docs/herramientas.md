# Seguimiento de herramientas y evidencias

La [ficha de contexto](contexto.md), el [SRS](srs.md) y el [backlog](backlog.md) son la referencia en `develop`. Los cambios se promueven por PR a `QA` junto con su evidencia y su estado. Cada resultado indica los criterios comprobados y los pendientes.

| Sprint | Herramientas | Artefactos y trazabilidad |
| --- | --- | --- |
| 1 · Análisis y diseño | ChatGPT, Google AI Studio, Antigravity IDE, Google Stitch y GitHub | Requisitos y diagramas en el repositorio, revisión de la ficha v0.1, [prompts](prompts-hu-01.md) y [evidencia visual de HU-01](evidencia-hu-01.md). Stitch es el lienzo del prototipo y Figma puede recibir el diseño si el equipo necesita editarlo allí. |
| 2 · Backend | Antigravity IDE, Google AI Studio, PostgreSQL, Postman y GitHub | SQL versionado, API REST, colección Postman, pruebas con datos ficticios y evidencias enlazadas con HU-01 a HU-06. [AI Studio propuso casos de clasificación](experimento-ia-hu-06.md) para contrastar con el contrato. |
| 3 · Frontend | Antigravity IDE, React, Stitch, navegador y GitHub | React consume el contrato documentado. El recorrido de HU-01 se compara con Stitch y las demás pantallas con el backlog. |
| 4 · Pruebas y despliegue | Antigravity IDE, navegador, Postman y GitHub | Pruebas API e interfaz, registro de hallazgos, instrucciones de despliegue y guion de sustentación con el historial de ramas. |

Para cada intervención de IA, registrar herramienta, prompt o tarea, versión de la ficha, historia, resultado incorporado y verificación. Cambiar la ficha y los prompts de las herramientas cuando el equipo apruebe cambios al MVP o encuentre diferencias verificadas.
