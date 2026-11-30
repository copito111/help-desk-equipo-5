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

- [ ] Validar el problema, los usuarios y el alcance del MVP.
- [ ] Completar y revisar el SRS con requisitos funcionales y no funcionales.
- [ ] Priorizar historias en el Product Backlog y revisar sus criterios de aceptación.
- [ ] Definir arquitectura, modelo entidad-relación y diagramas de casos de uso y de clases.
- [ ] Elegir la función de IA, la intervención humana y el comportamiento ante fallos.
- [ ] Prototipar y revisar los flujos prioritarios en Stitch o Figma.

## Bitácora de IA

| Herramienta y referencia | Aporte incorporado | Revisión y evidencia |
| --- | --- | --- |
| Codex · arranque del Sprint 1 · ficha v0.1 · HU-01 | Borrador del problema, RF-01, criterios CA-01 a CA-03 y base del proyecto para Antigravity. | Validación del problema y aprobación de criterios pendientes por parte del Equipo 5. |
| Antigravity IDE · revisión de HU-01 · ficha v0.1 · [prompt](../README.md#primer-mensaje-para-el-agente-de-antigravity) | Se precisó el resultado de HU-01, la validación de texto y el aviso de falta de permiso. | Codex revisó los hallazgos y ajustó el borrador. La aprobación del Equipo 5 y las pruebas del prototipo siguen pendientes. |
| Google AI Studio · revisión de HU-01 · ficha v0.1 · [prompt](prompts-hu-01.md#primer-mensaje-para-ai-studio) | Tres hallazgos sobre permisos, resultados observables y alcance por validar. | Codex contrastó la respuesta con HU-01 y registró las propuestas en la [evidencia de HU-01](evidencia-hu-01.md#google-ai-studio). |
| Google Stitch · prototipo de HU-01 · ficha v0.1 · [prompt](prompts-hu-01.md#google-stitch--prototipo-web) | Ocho vistas para escritorio y móvil vinculadas con CA-01, CA-02 y CA-03. | La [evidencia de Stitch](evidencia-hu-01.md#google-stitch) registra las pantallas observadas y las verificaciones pendientes. |
