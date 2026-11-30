# Sprint 1 · Análisis y diseño

## Problema por validar

Cuando las solicitudes de soporte se reciben por varios canales, puede ser difícil saber cuáles siguen pendientes, quién las está atendiendo y qué se ha hecho para resolverlas. El Help Desk busca centralizar las solicitudes en tickets y permitir el seguimiento de cada caso.

El rol inicial propuesto es **Solicitante**, una persona que necesita reportar una falla o pedir ayuda técnica. El equipo debe validar con una persona del proceso cuál es el canal real, qué información se necesita al momento de registrar una solicitud y si el seguimiento es el problema prioritario.

## Product Backlog inicial

### HU-01 · Registrar una solicitud de soporte

**Estado de la historia** · borrador para revisión.

Como solicitante, quiero registrar una solicitud de soporte para saber que se recibió y obtener un número de ticket como referencia.

**RF-01** · El sistema permite al solicitante registrar una solicitud de soporte con asunto y descripción.

| Criterio | Dado | Cuando | Entonces |
| --- | --- | --- | --- |
| CA-01 | Una persona inició sesión como solicitante | Envía un asunto y una descripción y ambos contienen al menos un carácter distinto de un espacio en blanco | Se registra un ticket asociado al solicitante con número único y estado inicial `Abierto`. La persona ve su número y estado. |
| CA-02 | El solicitante está en el formulario | Envía la solicitud con uno o ambos campos vacíos o compuestos solo por espacios en blanco | El formulario señala cada campo pendiente y conserva el otro campo si contiene texto. El sistema no registra el ticket. |
| CA-03 | Una persona inició sesión con una cuenta sin permiso de registro | Intenta registrar la solicitud | El sistema muestra un aviso de falta de permiso y no registra el ticket. |

**Evidencia prevista** · Durante el Sprint 1, recorrer el formulario y la confirmación en un prototipo y revisar los criterios con el equipo. Los efectos sobre los datos y permisos se comprobarán con la API en el Sprint 2. El flujo integrado se comprobará en el Sprint 3.

**Decisiones del equipo** · Validar los campos y el estado inicial con una persona del proceso. Evaluar una historia para consultar el ticket después de crearlo y definir qué ocurre si alguien intenta acceder al formulario sin iniciar sesión.

## Cierre del Sprint 1

- [x] Redactar el [SRS](srs.md) con hipótesis del problema, roles, alcance y requisitos funcionales y no funcionales.
- [x] Documentar [42 historias y sus 42 casos de uso](backlog.md), con condiciones, criterios y alternativas.
- [x] Definir [arquitectura, modelo entidad-relación, casos de uso y clases en draw.io](sprint-1/diagramas-help-desk.drawio).
- [x] Definir la sugerencia de categoría, la confirmación humana y la selección manual ante fallos en el SRS.
- [x] Generar y revisar visualmente el flujo prioritario HU-01 en [Stitch](evidencia-hu-01.md#google-stitch).
- [x] Entregar en Word el [SRS ampliado](../Entregables/Sprint-1/01-SRS.docx), los [42 casos con una imagen por caso](../Entregables/Sprint-1/02-Backlog-y-casos-de-uso.docx) y el [diseño con matriz de evidencias](../Entregables/Sprint-1/03-Diseno-y-evidencias.docx).
- [x] Entregar [42 diagramas individuales y editables](../Entregables/Sprint-1/04-Casos-de-uso-CU-01-a-CU-42.drawio) de CU-01 a CU-42.
- [x] Verificar HU-01 contra la aplicación React, Express y PostgreSQL. [Evidencia](evidencia-hu-01.md#verificación-del-flujo-en-la-aplicación-local)

**Cierre técnico documentado.** La [ficha v0.4](contexto.md) conserva las seis familias funcionales y añade 42 requisitos detallados, 12 no funcionales y el rastreo individual de historias y casos. Stitch conserva la revisión visual. Su vista previa independiente devolvió HTTP 502 en la repetición, de modo que la prueba interactiva se documenta con la aplicación local. El canal actual y las necesidades de usuarios reales siguen sujetos a validación de campo.

## Bitácora de IA

| Herramienta y referencia | Aporte incorporado | Revisión y evidencia |
| --- | --- | --- |
| Codex · arranque del Sprint 1 · ficha v0.1 · HU-01 | Borrador del problema, RF-01, criterios CA-01 a CA-03 y base del proyecto para Antigravity. | Validación del problema y aprobación de criterios pendientes por parte del Equipo 5. |
| Antigravity IDE · revisión de HU-01 · ficha v0.1 · [prompt](../README.md#primer-mensaje-para-el-agente-de-antigravity) | Se precisó el resultado de HU-01, la validación de texto y el aviso de falta de permiso. | Codex revisó los hallazgos y ajustó el borrador. La aprobación del Equipo 5 y las pruebas del prototipo siguen pendientes. |
| Google AI Studio · revisión de HU-01 · ficha v0.1 · [prompt](prompts-hu-01.md#primer-mensaje-para-ai-studio) | Tres hallazgos sobre permisos, resultados observables y alcance por validar. | Codex contrastó la respuesta con HU-01 y registró las propuestas en la [evidencia de HU-01](evidencia-hu-01.md#google-ai-studio). |
| Google Stitch · prototipo de HU-01 · ficha v0.1 · [prompt](prompts-hu-01.md#google-stitch--prototipo-web) | Ocho vistas para escritorio y móvil vinculadas con CA-01, CA-02 y CA-03. | La [evidencia de Stitch](evidencia-hu-01.md#google-stitch) registra las pantallas observadas y las verificaciones pendientes. |
