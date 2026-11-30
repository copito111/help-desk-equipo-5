# SRS · Help Desk con IA · Equipo 5

Versión v0.3 · Línea base técnica del Sprint 1 · Validación de campo pendiente.

## Problema y alcance

El equipo parte de la hipótesis de que las solicitudes llegan por varios canales y cuesta identificar las pendientes, quién las atiende y cómo se resolvieron. El MVP centraliza el registro, el seguimiento y los cambios de estado. Durante la formación se utilizarán cuentas y tickets ficticios. Adjuntos, notificaciones, autoservicio de cuentas y gestión multiequipo quedan fuera del MVP.

| Rol | Permisos |
| --- | --- |
| Solicitante | Iniciar sesión, crear tickets propios, consultar sus tickets, editarlos y cancelarlos mientras estén abiertos. |
| Agente de soporte | Consultar los tickets, tomar uno abierto, actualizar los que tenga asignados y confirmar manualmente su categoría. |

## Requisitos funcionales

| ID | Comportamiento | Historia |
| --- | --- | --- |
| RF-01 | Una persona con rol Solicitante y sesión activa registra una solicitud con asunto de 1 a 120 caracteres y descripción de 1 a 2.000, descontando espacios al inicio y al final. El sistema devuelve un número único y estado inicial `Abierto`. | HU-01 |
| RF-02 | Las cuentas previamente provisionadas ingresan por correo y contraseña. Al cerrar sesión se invalida la sesión. El acceso al formulario exige sesión activa y permiso de Solicitante. Una cuenta sin permiso recibe un aviso cuando intenta acceder o enviar. | HU-02, HU-01 |
| RF-03 | El Solicitante consulta el listado, detalle e historial de sus propios tickets. El Agente de soporte consulta la cola y el historial de atención. El listado permite filtrar por estado. | HU-03, HU-05 |
| RF-04 | Un Solicitante edita el asunto y la descripción o cancela un ticket propio mientras esté `Abierto`. La cancelación conserva el registro y termina su flujo. | HU-04 |
| RF-05 | Un Agente de soporte toma un ticket `Abierto` y queda asignado cuando pasa a `En atención`. Solo ese agente puede resolverlo o actualizar su categoría mientras lo atiende. Cada cambio registra actor, acción y fecha. | HU-05 |
| RF-06 | El Agente solicita una sugerencia de categoría y puede confirmarla o escoger otra. Categorías: `Hardware`, `Software`, `Red`, `Acceso`, `Otro`. Ante una sugerencia ausente o un fallo, el selector manual sigue disponible. | HU-06 |

## Requisitos no funcionales

| ID | Requisito | Evidencia prevista |
| --- | --- | --- |
| RNF-01 | Cada operación autorizada comprueba sesión, rol y propiedad o asignación según corresponda. Las contraseñas se almacenan con hash y cada token de sesión con su hash. | Pruebas de API, incluidos accesos cruzados y cierre de sesión. |
| RNF-02 | Los cambios de estado y su historial se guardan en una transacción. Los datos se conservan al reiniciar la aplicación. | Pruebas de integración contra PostgreSQL. |
| RNF-03 | El formulario funciona con teclado, mensajes visibles por campo y etiquetas asociadas. La interfaz se adapta a una pantalla móvil de 390 px y a escritorio. | Recorrido con teclado y capturas de las dos resoluciones. |
| RNF-04 | La IA requiere una acción del agente. El modo Gemini usa una clave del servidor, un tiempo máximo de respuesta y texto ficticio durante la formación. El modo local se identifica como demostración. | Pruebas del contrato del proveedor, un resultado inválido o sin respuesta y guardado manual. |
| RNF-05 | El proyecto se inicia desde un checkout limpio con variables documentadas y una base PostgreSQL. API y frontend respetan el mismo origen al desplegar el MVP. | Receta de despliegue reproducida y comprobación de salud. |

## Decisiones de implementación

Se adoptan dos roles, una cola de atención y cuatro estados para construir el MVP de formación. La aplicación se usa con datos ficticios y cuentas provisionadas. La sugerencia de IA será optativa y el agente conserva la decisión. El equipo debe validar el canal actual de soporte, los perfiles reales, los campos y la política de datos antes de usar información de una organización.

El [Product Backlog](backlog.md) contiene 42 historias y 42 casos de uso trazados a los requisitos. La [arquitectura de referencia](arquitectura.md), los [diagramas editables de draw.io](sprint-1/diagramas-help-desk.drawio) y el [expediente técnico en Word](sprint-1/expediente-tecnico-sprint-1.docx) completan la línea base.
