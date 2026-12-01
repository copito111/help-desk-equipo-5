# SRS · Help Desk con IA · Equipo 5

Versión v0.4 · Línea base técnica del Sprint 1 · Validación de campo pendiente.

## Problema y alcance

El equipo parte de la hipótesis de que las solicitudes llegan por varios canales y cuesta identificar las pendientes, quién las atiende y cómo se resolvieron. El MVP centraliza el registro, el seguimiento y los cambios de estado. Durante la formación se utilizarán cuentas y tickets ficticios. Adjuntos, notificaciones, autoservicio de cuentas y gestión multiequipo quedan fuera del MVP.

| Rol | Permisos |
| --- | --- |
| Solicitante | Iniciar sesión, crear tickets propios, consultar sus tickets, editarlos y cancelarlos mientras estén abiertos. |
| Agente de soporte | Consultar los tickets, tomar uno abierto, actualizar los que tenga asignados y confirmar manualmente su categoría. |

## Familias funcionales RF-01 a RF-06

| ID | Comportamiento | Historia |
| --- | --- | --- |
| RF-01 | Una persona con rol Solicitante y sesión activa registra una solicitud con asunto de 1 a 120 caracteres y descripción de 1 a 2.000, descontando espacios al inicio y al final. El sistema devuelve un número único y estado inicial `Abierto`. | HU-01 |
| RF-02 | Las cuentas previamente provisionadas ingresan por correo y contraseña. Al cerrar sesión se invalida la sesión. El acceso al formulario exige sesión activa y permiso de Solicitante. Una cuenta sin permiso recibe un aviso cuando intenta acceder o enviar. | HU-02, HU-01 |
| RF-03 | El Solicitante consulta el listado, detalle e historial de sus propios tickets. El Agente de soporte consulta la cola y el historial de atención. El listado permite filtrar por estado. | HU-03, HU-05 |
| RF-04 | Un Solicitante edita el asunto y la descripción o cancela un ticket propio mientras esté `Abierto`. La cancelación conserva el registro y termina su flujo. | HU-04 |
| RF-05 | Un Agente de soporte toma un ticket `Abierto` y queda asignado cuando pasa a `En atención`. Solo ese agente puede resolverlo o actualizar su categoría mientras lo atiende. Cada cambio registra actor, acción y fecha. | HU-05 |
| RF-06 | El Agente solicita una sugerencia de categoría y puede confirmarla o escoger otra. Categorías: `Hardware`, `Software`, `Red`, `Acceso`, `Otro`. Ante una sugerencia ausente o un fallo, el selector manual sigue disponible. | HU-06 |

## Requisitos detallados RF-07 a RF-48

Cada requisito se vincula con su historia y caso. El [SRS en Word](sprint-1/01-SRS.docx) especifica condición, resultado exigido, comprobación y correspondencia con los cuatro sprints.

| ID | Familia | Historia y caso | Comportamiento |
| --- | --- | --- | --- |
| RF-07 | RF-01 | HU-01 / CU-01 | El sistema crea el ticket propio, muestra número HD y estado Abierto. |
| RF-08 | RF-02 | HU-02 / CU-02 | El sistema crea una sesión y muestra el perfil correspondiente. |
| RF-09 | RF-03 | HU-03 / CU-03 | El sistema muestra solo tickets propios con número, asunto y estado. |
| RF-10 | RF-04 | HU-04 / CU-04 | Los datos válidos y el evento de edición quedan registrados. |
| RF-11 | RF-05 | HU-05 / CU-05 | Queda asignado al agente y pasa a En atención en la misma transacción. |
| RF-12 | RF-06 | HU-06 / CU-06 | Se muestra la categoría sugerida o una indicación de ausencia junto con su origen. |
| RF-13 | RF-01 | HU-07 / CU-07 | El asunto recibe un mensaje visible y se conserva la descripción. |
| RF-14 | RF-01 | HU-08 / CU-08 | La descripción recibe un mensaje visible y se conserva el asunto. |
| RF-15 | RF-01 | HU-09 / CU-09 | Se rechaza el dato excedido y se identifica el campo. |
| RF-16 | RF-01 | HU-10 / CU-10 | Se guardan asunto y descripción recortados. |
| RF-17 | RF-01 | HU-11 / CU-11 | Se muestra un número HD asociado al ticket y el estado Abierto. |
| RF-18 | RF-02 | HU-12 / CU-12 | El acceso exige sesión y la API responde 401. |
| RF-19 | RF-02 | HU-13 / CU-13 | La API devuelve 403 y conserva la cola sin un ticket nuevo. |
| RF-20 | RF-02 | HU-14 / CU-14 | Cada campo faltante se señala y no se abre sesión. |
| RF-21 | RF-02 | HU-15 / CU-15 | La API responde 401 con el mismo mensaje genérico. |
| RF-22 | RF-02 | HU-16 / CU-16 | El cliente verifica la sesión y recupera la vista correspondiente. |
| RF-23 | RF-02 | HU-17 / CU-17 | Se elimina la sesión y vuelve el formulario de ingreso. |
| RF-24 | RF-02 | HU-18 / CU-18 | La API responde 429 y omite la creación de sesión. |
| RF-25 | RF-03 | HU-19 / CU-19 | La interfaz comunica que no se encontraron solicitudes. |
| RF-26 | RF-03 | HU-20 / CU-20 | La consulta muestra solo tickets propios que cumplen el filtro. |
| RF-27 | RF-03 | HU-21 / CU-21 | Ve número, asunto, descripción, estado y los datos aplicables al ticket. |
| RF-28 | RF-03 | HU-22 / CU-22 | Se muestran las acciones existentes, con actor y fecha, en orden cronológico. |
| RF-29 | RF-03 | HU-23 / CU-23 | La API niega el acceso y omite el contenido y el historial. |
| RF-30 | RF-04 | HU-24 / CU-24 | El ticket pasa a Cancelado y queda un evento de historial. |
| RF-31 | RF-04 | HU-25 / CU-25 | El registro permanece visible con su estado Cancelado. |
| RF-32 | RF-04 | HU-26 / CU-26 | La API devuelve conflicto y conserva los datos anteriores. |
| RF-33 | RF-04 | HU-27 / CU-27 | La API devuelve conflicto y conserva el ticket en atención. |
| RF-34 | RF-04 | HU-28 / CU-28 | Se indica el campo y se conserva la versión persistida. |
| RF-35 | RF-05 | HU-29 / CU-29 | Se muestran solicitudes, estados y un acceso al detalle. |
| RF-36 | RF-03 | HU-30 / CU-30 | Se muestran los tickets que cumplen el filtro elegido. |
| RF-37 | RF-05 | HU-31 / CU-31 | Una transacción gana y la otra recibe 409. |
| RF-38 | RF-05 | HU-32 / CU-32 | Se muestra el responsable o su referencia y el estado En atención. |
| RF-39 | RF-05 | HU-33 / CU-33 | El estado cambia a Resuelto y se registra el evento. |
| RF-40 | RF-05 | HU-34 / CU-34 | La API devuelve 403 y conserva los datos y el estado. |
| RF-41 | RF-05 | HU-35 / CU-35 | Se muestran eventos con actor, acción y fecha ordenada. |
| RF-42 | RF-06 | HU-36 / CU-36 | Se rechaza por estado o permiso y no se solicita clasificación. |
| RF-43 | RF-06 | HU-37 / CU-37 | La sugerencia del catálogo se acompaña de su origen. |
| RF-44 | RF-06 | HU-38 / CU-38 | En modo local se informa ausencia de sugerencia y el selector queda habilitado. |
| RF-45 | RF-06 | HU-39 / CU-39 | Solo la confirmación cambia la categoría y añade el evento. |
| RF-46 | RF-06 | HU-40 / CU-40 | La API devuelve ausencia controlada y la selección manual se puede confirmar. |
| RF-47 | RF-06 | HU-41 / CU-41 | La API devuelve 400 y la categoría anterior se conserva. |
| RF-48 | RF-03 | HU-42 / CU-42 | Se ve el estado Resuelto y el evento de resolución. |

## Requisitos no funcionales

| ID | Exigencia | Comprobación |
| --- | --- | --- |
| RNF-01 | Persistir hashes de las contraseñas y los tokens de sesión. Comprobar sesión, rol y alcance en operaciones protegidas. | Revisar las migraciones y el servicio de autenticación. Ejecutar casos de sesión y acceso entre cuentas. |
| RNF-02 | Guardar las mutaciones y sus eventos en la misma transacción. Conservar un único responsable si dos agentes toman el mismo ticket. | Ejecutar una toma concurrente en PostgreSQL. Para comprobar reversión, inducir un fallo de evento en una base de QA. |
| RNF-03 | El formulario de creación se recorre con teclado, asocia mensajes con campos y conserva las etiquetas a 390 px y en escritorio. | Usar Tab, Shift+Tab y Enter. Revisar foco, mensajes y ausencia de desbordamiento a 390 px. |
| RNF-04 | Usar ejemplos ficticios durante la formación, acotar la espera del proveedor e identificar el origen del resultado. Mantener la clasificación manual disponible. | Ejecutar error, abstención y resultado inválido con proveedor de pruebas. Verificar que el guardado manual sigue disponible. |
| RNF-05 | Documentar variables, migración y compilación. En el modo integrado, Express sirve React y la API desde el mismo origen. | Repetir npm ci, la migración y la compilación en un checkout de QA. Revisar la raíz y la salud de la API. |
| RNF-06 | En un despliegue externo usar HTTPS y la cookie de sesión Secure, HttpOnly y SameSite=Lax. | Verificar los atributos y el HTTPS del entorno desplegado. El arranque local en modo producción ya registró los atributos. |
| RNF-07 | Mantener las credenciales y claves fuera del historial de Git. El sembrado de cuentas demo queda restringido al entorno de desarrollo. | Verificar que .env esté ignorado y que la prueba del sembrado en producción se rechace. |
| RNF-08 | Exponer mensajes legibles para fallos controlados. Ante errores 5xx, devolver un mensaje genérico y reservar los detalles al servidor. | Provocar un fallo controlado en QA y revisar el cuerpo de respuesta y el registro del servidor. |
| RNF-09 | Preservar actor, acción y fecha de cambios autorizados, incluidos cancelación y resolución. Ordenar los eventos para el seguimiento. | Comparar el historial visible con el detalle de API después de completar el recorrido. |
| RNF-10 | Conservar tickets, estados y eventos en PostgreSQL entre reinicios del proceso de aplicación. | Registrar un ticket de QA, reiniciar solo Express y recuperar la misma referencia y su historial. |
| RNF-11 | Mantener solicitudes y respuestas JSON según el contrato de API, con errores HTTP interpretables por React y Postman. | Ejecutar la colección versionada en QA y comparar el contrato con los campos recibidos. |
| RNF-12 | Referenciar los mismos IDs de requisitos, historias y casos en los artefactos. Conservar pruebas y evidencia con cada promoción a QA. | Verificar coincidencia de IDs y revisar el PR de promoción, el historial y la bitácora de herramientas. |

## Decisiones de implementación

Se adoptan dos roles, una cola de atención y cuatro estados para construir el MVP de formación. La aplicación se usa con datos ficticios y cuentas provisionadas. La sugerencia de IA será optativa y el agente conserva la decisión. El equipo debe validar el canal actual de soporte, los perfiles reales, los campos y la política de datos antes de usar información de una organización.

El [Product Backlog](backlog.md) contiene 42 historias y 42 casos de uso trazados a los requisitos. La [arquitectura de referencia](arquitectura.md), los [diagramas generales de arquitectura y dominio](sprint-1/diagramas-generales/README.md), los [42 diagramas individuales por caso de uso (CU-01 a CU-42)](sprint-1/casos-de-uso/README.md) y el [SRS en Word](sprint-1/01-SRS.docx) completan la línea base.
