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
- [x] Definir [arquitectura, modelo entidad-relación, casos de uso y clases en diagramas draw.io individuales](sprint-1/diagramas-generales/README.md).
- [x] Definir la sugerencia de categoría, la confirmación humana y la selección manual ante fallos en el SRS.
- [x] Generar y revisar visualmente el flujo prioritario HU-01 en Stitch. [Ver evidencia abajo](#google-stitch)
- [x] Entregar en Word el [SRS ampliado](sprint-1/01-SRS.docx), los [42 casos con una imagen por caso](sprint-1/02-Backlog-y-casos-de-uso.docx) y el [diseño con matriz de evidencias](sprint-1/03-Diseno-y-evidencias.docx).
- [x] Entregar [42 diagramas individuales y editables](sprint-1/casos-de-uso/README.md) de CU-01 a CU-42.
- [x] Verificar HU-01 contra la aplicación React, Express y PostgreSQL. [Ver evidencia abajo](#verificación-del-flujo-en-la-aplicación-local)

**Cierre técnico documentado.** La [ficha v0.4](contexto.md) conserva las seis familias funcionales y añade 42 requisitos detallados, 12 no funcionales y el rastreo individual de historias y casos. Stitch conserva la revisión visual. Su vista previa independiente devolvió HTTP 502 en la repetición, de modo que la prueba interactiva se documenta con la aplicación local. El canal actual y las necesidades de usuarios reales siguen sujetos a validación de campo.

## Bitácora de IA

| Herramienta y referencia | Aporte incorporado | Revisión y evidencia |
| --- | --- | --- |
| Codex · arranque del Sprint 1 · ficha v0.1 · HU-01 | Borrador del problema, RF-01, criterios CA-01 a CA-03 y base del proyecto para Antigravity. | Validación del problema y aprobación de criterios pendientes por parte del Equipo 5. |
| Antigravity IDE · revisión de HU-01 · ficha v0.1 · [prompt](../README.md#primer-mensaje-para-el-agente-de-antigravity) | Se precisó el resultado de HU-01, la validación de texto y el aviso de falta de permiso. | Codex revisó los hallazgos y ajustó el borrador. La aprobación del Equipo 5 y las pruebas del prototipo siguen pendientes. |
| Google AI Studio · revisión de HU-01 · ficha v0.1 · [prompt](#primer-mensaje-para-ai-studio) | Tres hallazgos sobre permisos, resultados observables y alcance por validar. | Codex contrastó la respuesta con HU-01 y registró las propuestas en la [evidencia de AI Studio](#google-ai-studio). |
| Google Stitch · prototipo de HU-01 · ficha v0.1 · [prompt](#google-stitch--prototipo-web) | Ocho vistas para escritorio y móvil vinculadas con CA-01, CA-02 y CA-03. | La [evidencia de Stitch](#google-stitch) registra las pantallas observadas y las verificaciones pendientes. |

---

## Evidencias de HU-01 (Google AI Studio y Google Stitch)

Ficha de contexto v0.1 y borrador de HU-01 del commit `0cde991`. Los hallazgos y el prototipo son insumos para la revisión del Equipo 5.

### Google AI Studio

Se ejecutó el modo **REVISIÓN** en el Playground con las instrucciones de sistema y la ficha v0.1. Gemini devolvió tres hallazgos. Esta síntesis conserva el resultado en el repositorio porque el historial de Drive requiere habilitar acceso.

| Referencia | Hallazgo y propuesta | Cómo verificarlo |
| --- | --- | --- |
| CA-01 y CA-03 | Acordar si una cuenta sin permiso ve el formulario y recibe el aviso al enviar, o si se restringe el acceso al formulario. Definir también el comportamiento sin sesión. | Revisar el comportamiento visible en el prototipo. En el Sprint 2, comprobar en la API el rechazo y la ausencia de un ticket registrado. |
| CA-01 y CA-02 | Hacer explícita la confirmación visible con número y estado. Al enviar, identificar cada campo vacío o con solo espacios junto a ese campo y conservar el texto válido ya ingresado. | Recorrer el caso válido y el de campos vacíos en el prototipo. En el Sprint 2, comprobar persistencia, asociación y unicidad del número. |
| Ficha v0.1 y RF-01 | Validar el canal de soporte, el usuario principal, los campos obligatorios y el estado inicial. Acordar si la consulta posterior requiere otra historia. | Contrastar el borrador con una persona del proceso y registrar la decisión en la ficha y el backlog. |

**Resultado observado** · Una respuesta de revisión de requisitos. Las verificaciones de API y PostgreSQL se completaron en el Sprint 2.

### Google Stitch

Se generó un sistema visual y ocho vistas en el proyecto del Equipo 5, con acceso limitado a las personas invitadas. Las cuatro variantes se pueden inspeccionar en escritorio y móvil. [Proyecto en Stitch](https://stitch.google.com/projects/10975412499487700399)

| Vista | Evidencia en el lienzo |
| --- | --- |
| Nueva solicitud | Formulario con Asunto y Descripción vacíos y botón Enviar solicitud. El inicio quedó sin avisos de validación ni de confirmación. |
| CA-01 | Confirmación con el número ficticio `HD-0001` y el estado `Abierto`. |
| CA-02 | Variante con mensajes de campo requerido y un ejemplo de texto conservado. |
| CA-03 | Variante con aviso de acceso denegado y formulario deshabilitado. |

La revisión inicial detectó avisos de error y éxito en el formulario antes del envío. Stitch aplicó el [ajuste](#ajuste-después-de-revisar-el-lienzo) a las dos pantallas iniciales. Se verificó el contenido del formulario corregido en escritorio y móvil y la presencia de las seis variantes.

**Alcance en Stitch.** La evidencia corresponde a las ocho pantallas renderizadas. El proyecto del equipo cargó en la revisión del 30 de noviembre de 2026. El enlace directo volvió a devolver HTTP 502, el formulario incrustado no recibió clics ni foco de teclado desde el lienzo y no se pudo confirmar la descarga ZIP. En una comprobación posterior en entorno local (30 de noviembre de 2026), la URL pública solo devuelve la carcasa de inicio de sesión de Google/Stitch sin exportación local disponible en el equipo, por lo que el recorrido interactivo dentro de Stitch sigue bloqueado y requiere una sesión autenticada con acceso al proyecto. El recorrido interactivo equivalente del prototipo se verificó directamente en la aplicación React + PostgreSQL.

### Verificación del flujo en la aplicación local

El recorrido interactivo se ejecutó el 30 de noviembre de 2026 sobre React, Express y PostgreSQL local con datos ficticios. Al enviar sin descripción se mostró el error junto al campo y el asunto quedó intacto (CA-02). Al completar ambos datos se registró `HD-0005` con estado Abierto (CA-01). La colección de Postman verificó que la cuenta agente recibe `403` al intentar crear un ticket (CA-03). En pantalla móvil de 390 px se observaron ambos campos con etiquetas asociadas, con un ancho del documento de 390 px.

Esta evidencia se incorpora al cierre técnico y al [diseño y evidencias en Word](sprint-1/03-Diseno-y-evidencias.docx). La participación de una persona del proceso requiere una sesión separada de validación de campo.

---

## Prompts ejecutados para HU-01

Los dos prompts usan el [borrador de HU-01](#hu-01--registrar-una-solicitud-de-soporte) y la [ficha de contexto v0.1](contexto.md). Los resultados se incorporan a la bitácora del sprint cuando se verifiquen. El alcance y los criterios quedan sujetos a revisión del Equipo 5.

### Google AI Studio · System Instructions

```text
Actúa como revisor técnico del Help Desk con IA del Equipo 5, un proyecto de formación con Node.js, React y PostgreSQL. Trabaja únicamente sobre la tarea y la versión de la ficha de contexto que te comparto. Conserva la terminología aprobada.

Responde según el modo que te indique.

REVISIÓN. Revisa el fragmento del SRS, backlog, contrato de API o plan de pruebas que te entregue. Busca ambigüedades, contradicciones y criterios que no se puedan verificar. Devuelve hasta tres hallazgos prioritarios. Para cada uno, indica el ID o fragmento afectado, el problema, una corrección propuesta y cómo verificarla. Marca las decisiones que requieran aprobación del equipo.

EXPERIMENTO DE IA. Trabaja con una sola función y ejemplos ficticios. Usa las entradas, salidas y reglas aprobadas. Si la función sigue en evaluación, etiqueta el experimento como borrador. Propón cinco casos con entrada y resultado esperado, incluidos un caso normal, uno ambiguo y uno con información insuficiente. Indica cuándo interviene una persona y qué resultado debe mostrar el sistema si la IA no responde. Si te entrego salidas observadas, compáralas con lo esperado y explica qué ajuste probarías después.

Termina con un resumen que pueda pasar al equipo: sprint, ID de historia, versión revisada, propuesta, evidencia y decisión pendiente. Distingue los casos propuestos de los resultados observados.
```

### Primer mensaje para AI Studio

```text
Modo REVISIÓN. Revisa esta historia y sus criterios de aceptación. Enfócate en quién puede ejecutar la acción, qué resultado debe observarse y qué falta decidir. Devuelve solo los hallazgos de esta historia.

Ficha de contexto: Help Desk con IA — Equipo 5 · Sprint 1 · v0.1 · borrador. Tecnologías previstas: Node.js, React y PostgreSQL. Rol propuesto: Solicitante, con permiso para registrar solicitudes propias. Campos propuestos: asunto y descripción. Estado inicial propuesto: Abierto. Resultado esperado: confirmación con número de ticket y estado inicial. La función de IA está pendiente. Pendiente de validar: canal actual de soporte, usuario principal, campos obligatorios, estado inicial, consulta posterior y acceso sin sesión. Hipótesis del problema: cuando se reciben solicitudes por varios canales, puede ser difícil saber cuáles siguen pendientes, quién las atiende y qué se ha hecho para resolverlas.

HU-01 · Registrar una solicitud de soporte. Como solicitante, quiero registrar una solicitud de soporte para saber que se recibió y obtener un número de ticket como referencia. RF-01: el sistema permite al solicitante registrar una solicitud con asunto y descripción.

CA-01. Una persona inició sesión como solicitante. Si asunto y descripción contienen cada uno al menos un carácter distinto de un espacio en blanco, se registra un ticket asociado a la persona, con número único y estado inicial Abierto. La persona ve el número y el estado.
CA-02. En el formulario, si uno o ambos campos están vacíos o contienen solo espacios en blanco, se señala cada campo pendiente, se conserva el otro si contiene texto y no se registra el ticket.
CA-03. Si una persona con sesión iniciada carece del permiso de registro e intenta enviar la solicitud, el sistema muestra un aviso de falta de permiso y no registra el ticket.

Referencias: docs/contexto.md y docs/sprint-1.md, rama develop. La verificación prevista en Sprint 1 es un recorrido del prototipo seguido de revisión del equipo. El registro de datos y los permisos se comprobarán con la API en Sprint 2.
```

### Google Stitch · prototipo web

```text
Diseña un prototipo web responsive en español para el Help Desk con IA del Equipo 5. Trabaja un solo flujo. Ficha de contexto: Sprint 1, v0.1, HU-01. La historia está en borrador para revisión del equipo.

Flujo: HU-01 · Registrar una solicitud de soporte.
Rol y permiso propuestos: Solicitante con sesión iniciada y permiso para registrar una solicitud propia.
Inicio y resultado esperado: formulario Nueva solicitud de soporte → confirmación de registro con número de ticket y estado inicial Abierto.
Campos requeridos para el borrador: Asunto y Descripción. Acción principal: Enviar solicitud.

CA-01. Con texto en ambos campos, simula la creación y muestra una confirmación con un número ficticio como HD-0001 y el estado Abierto.
CA-02. Si un campo, o ambos, están vacíos o solo contienen espacios en blanco, simula el mensaje junto a cada campo afectado, conserva el texto ya ingresado y permanece en el formulario.
CA-03. Como variante para una cuenta con sesión iniciada y sin permiso, representa el intento rechazado con un aviso visible y sin confirmación de registro.

Diseña las pantallas o variantes necesarias para recorrer el flujo en escritorio y móvil. Conecta las interacciones principales si el lienzo lo permite. Incluye un estado de envío en curso cuando resulte útil para el recorrido. Usa etiquetas claras, contraste legible y estados distinguibles sin depender solo del color. Identifica las pantallas y variantes con HU-01 y los criterios correspondientes. Usa exclusivamente datos ficticios.

Las decisiones sobre el acceso sin sesión, la consulta posterior del ticket y la función de IA siguen pendientes. Mantén el prototipo centrado en el registro y su confirmación. Referencias: docs/contexto.md, docs/sprint-1.md y criterios CA-01 a CA-03 del repositorio.
```

### Ajuste después de revisar el lienzo

```text
Ajusta únicamente las dos pantallas iniciales «HU-01 · Nueva solicitud de soporte» en escritorio y móvil. En el lienzo se ven al mismo tiempo los avisos de error y de éxito antes de enviar. La pantalla inicial debe mostrar los campos Asunto y Descripción y el botón Enviar solicitud, con ambos campos vacíos y sin banners de error ni de confirmación visibles. Conserva las seis pantallas existentes de CA-01, CA-02 y CA-03 como variantes separadas y reutiliza el diseño existente. Si el lienzo admite interacciones, conecta la salida válida con la confirmación CA-01 y la validación con la variante CA-02. Usa las conexiones nativas de Stitch si están disponibles y conserva CA-03 como recorrido alterno de la cuenta sin permiso. Mantén el alcance en HU-01 y la ficha v0.1.
```
