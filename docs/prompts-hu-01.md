# Prompts de HU-01 · Sprint 1 · Ficha v0.1

Los dos prompts usan el [borrador de HU-01](sprint-1.md#hu-01--registrar-una-solicitud-de-soporte) y la [ficha de contexto v0.1](contexto.md). Los resultados se incorporan a la bitácora del sprint cuando se verifiquen. El alcance y los criterios quedan sujetos a revisión del Equipo 5.

## Google AI Studio · System Instructions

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

## Google Stitch · prototipo web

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
