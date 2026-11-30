# Ficha de contexto v0.3

Estado de la ficha · base operativa del MVP de formación. La evidencia de HU-01 en AI Studio y Stitch corresponde a la versión v0.1.

```text
Proyecto: Help Desk con IA — Equipo 5
Sprint y versión: diseño Sprint 1 / v0.3
Tecnologías previstas: Node.js, React y PostgreSQL
Historias: HU-01 a HU-42, cada una con su caso CU del mismo número. Áreas: registro, sesión, seguimiento, edición, atención y sugerencia de categoría.
Roles: Solicitante y Agente de soporte
Registro: solo el Solicitante con sesión activa registra solicitudes propias
Campos de HU-01: asunto y descripción
Estados: Abierto, En atención, Resuelto y Cancelado
Resultado esperado: confirmación con número de ticket y estado inicial
Función de IA: sugerir una categoría a petición del agente. El agente la confirma o elige otra. El selector manual sigue disponible ante un fallo.
Referencias: docs/srs.md, docs/backlog.md, docs/arquitectura.md y docs/evidencia-hu-01.md
Pendiente de validación de campo: canal actual, usuarios reales, campos y autorización para datos de una organización
```

Al pasar una tarea a otra herramienta, copia esta ficha y agrega un objetivo concreto. Usa el mismo ID para relacionar el requisito, el prototipo, el endpoint y la prueba cuando existan.

Los [prompts de HU-01 para Google AI Studio y Stitch](prompts-hu-01.md) preservan la ficha v0.1. El [experimento de clasificación](experimento-ia-hu-06.md) usa la v0.2. La línea base v0.3 usa las mismas reglas del MVP y amplía su trazabilidad a 42 casos en el [expediente del Sprint 1](sprint-1/expediente-tecnico-sprint-1.docx).
