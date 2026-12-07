# Product Backlog · 42 historias de usuario

Línea base actualizada **v1.1** (Sprints 1–4). Cada una de las 42 historias incorpora su **imagen de Historia de Usuario (`HU-xx.png`)** y su **imagen de Diagrama de Caso de Uso (`CU-xx.png`)**, tanto en este documento como en [01-SRS.docx](sprint-1/01-SRS.docx) y [02-Backlog-y-casos-de-uso.docx](sprint-1/02-Backlog-y-casos-de-uso.docx).

[Word de historias y casos](sprint-1/02-Backlog-y-casos-de-uso.docx) e [Índice de los 42 diagramas individuales editables (CU-01 a CU-42)](sprint-1/casos-de-uso/README.md).

## Prioridad y trazabilidad

| Prioridad | Historia | Caso | Familia y requisito detallado | Grupo |
| --- | --- | --- | --- | --- |
| P1 | HU-01 Registrar una solicitud | [CU-01](#hu-01--cu-01) | RF-01 / RF-07 | Registro |
| P1 | HU-02 Iniciar sesión | [CU-02](#hu-02--cu-02) | RF-02 / RF-08 | Sesión |
| P1 | HU-03 Listar mis solicitudes | [CU-03](#hu-03--cu-03) | RF-03 / RF-09 | Seguimiento |
| P1 | HU-04 Editar una solicitud abierta | [CU-04](#hu-04--cu-04) | RF-04 / RF-10 | Edición y cancelación |
| P1 | HU-05 Tomar un ticket abierto | [CU-05](#hu-05--cu-05) | RF-05 / RF-11 | Atención |
| P2 | HU-06 Solicitar una sugerencia | [CU-06](#hu-06--cu-06) | RF-06 / RF-12 | Categoría e IA |
| P1 | HU-07 Detectar asunto vacío | [CU-07](#hu-07--cu-07) | RF-01 / RF-13 | Registro |
| P1 | HU-08 Detectar descripción vacía | [CU-08](#hu-08--cu-08) | RF-01 / RF-14 | Registro |
| P1 | HU-09 Respetar los límites de texto | [CU-09](#hu-09--cu-09) | RF-01 / RF-15 | Registro |
| P1 | HU-10 Normalizar espacios exteriores | [CU-10](#hu-10--cu-10) | RF-01 / RF-16 | Registro |
| P1 | HU-11 Confirmar la referencia | [CU-11](#hu-11--cu-11) | RF-01 / RF-17 | Registro |
| P1 | HU-12 Exigir sesión para registrar | [CU-12](#hu-12--cu-12) | RF-02 / RF-18 | Registro |
| P1 | HU-13 Restringir creación por rol | [CU-13](#hu-13--cu-13) | RF-02 / RF-19 | Registro |
| P1 | HU-14 Validar credenciales requeridas | [CU-14](#hu-14--cu-14) | RF-02 / RF-20 | Sesión |
| P1 | HU-15 Mostrar error de ingreso | [CU-15](#hu-15--cu-15) | RF-02 / RF-21 | Sesión |
| P1 | HU-16 Recuperar la sesión al recargar | [CU-16](#hu-16--cu-16) | RF-02 / RF-22 | Sesión |
| P1 | HU-17 Cerrar la sesión | [CU-17](#hu-17--cu-17) | RF-02 / RF-23 | Sesión |
| P1 | HU-18 Limitar intentos fallidos | [CU-18](#hu-18--cu-18) | RF-02 / RF-24 | Sesión |
| P1 | HU-19 Entender la lista vacía | [CU-19](#hu-19--cu-19) | RF-03 / RF-25 | Seguimiento |
| P1 | HU-20 Filtrar por estado | [CU-20](#hu-20--cu-20) | RF-03 / RF-26 | Seguimiento |
| P1 | HU-21 Consultar el detalle propio | [CU-21](#hu-21--cu-21) | RF-03 / RF-27 | Seguimiento |
| P1 | HU-22 Consultar el historial | [CU-22](#hu-22--cu-22) | RF-03 / RF-28 | Seguimiento |
| P1 | HU-23 Restringir el detalle ajeno | [CU-23](#hu-23--cu-23) | RF-03 / RF-29 | Seguimiento |
| P1 | HU-24 Cancelar una solicitud abierta | [CU-24](#hu-24--cu-24) | RF-04 / RF-30 | Edición y cancelación |
| P2 | HU-25 Consultar el ticket cancelado | [CU-25](#hu-25--cu-25) | RF-04 / RF-31 | Edición y cancelación |
| P2 | HU-26 Restringir edición en atención | [CU-26](#hu-26--cu-26) | RF-04 / RF-32 | Edición y cancelación |
| P2 | HU-27 Restringir cancelación en atención | [CU-27](#hu-27--cu-27) | RF-04 / RF-33 | Edición y cancelación |
| P2 | HU-28 Validar datos al editar | [CU-28](#hu-28--cu-28) | RF-04 / RF-34 | Edición y cancelación |
| P2 | HU-29 Consultar la cola | [CU-29](#hu-29--cu-29) | RF-05 / RF-35 | Atención |
| P2 | HU-30 Filtrar la cola | [CU-30](#hu-30--cu-30) | RF-03 / RF-36 | Atención |
| P2 | HU-31 Evitar doble asignación | [CU-31](#hu-31--cu-31) | RF-05 / RF-37 | Atención |
| P2 | HU-32 Identificar al responsable | [CU-32](#hu-32--cu-32) | RF-05 / RF-38 | Atención |
| P2 | HU-33 Resolver un ticket | [CU-33](#hu-33--cu-33) | RF-05 / RF-39 | Atención |
| P2 | HU-34 Restringir la gestión ajena | [CU-34](#hu-34--cu-34) | RF-05 / RF-40 | Atención |
| P2 | HU-35 Conservar la trazabilidad | [CU-35](#hu-35--cu-35) | RF-05 / RF-41 | Atención |
| P2 | HU-36 Exigir condición para sugerir | [CU-36](#hu-36--cu-36) | RF-06 / RF-42 | Categoría e IA |
| P2 | HU-37 Identificar el origen | [CU-37](#hu-37--cu-37) | RF-06 / RF-43 | Categoría e IA |
| P2 | HU-38 Abstenerse ante ambigüedad | [CU-38](#hu-38--cu-38) | RF-06 / RF-44 | Categoría e IA |
| P2 | HU-39 Confirmar de forma explícita | [CU-39](#hu-39--cu-39) | RF-06 / RF-45 | Categoría e IA |
| P2 | HU-40 Clasificar ante fallo del proveedor | [CU-40](#hu-40--cu-40) | RF-06 / RF-46 | Categoría e IA |
| P2 | HU-41 Validar el catálogo permitido | [CU-41](#hu-41--cu-41) | RF-06 / RF-47 | Categoría e IA |
| P2 | HU-42 Reflejar el resultado de atención | [CU-42](#hu-42--cu-42) | RF-03 / RF-48 | Seguimiento |

## Historias y casos de uso

### HU-01 · CU-01

**Registrar una solicitud**

Como solicitante, quiero registrar una solicitud con asunto y descripción para notificar una falla y obtener una referencia.

- Precondición. Sesión activa como solicitante.
- Acción. Escribe texto válido en ambos campos y envía.
- Resultado y criterio de aceptación. El sistema crea el ticket propio, muestra número HD y estado Abierto.
- Alternativa. Si un campo falla, aplica CA-02 y conserva el texto válido.

![Historia de usuario HU-01](sprint-1/historias-de-usuario/HU-01.png)

![Diagrama de caso de uso CU-01](sprint-1/casos-de-uso/imagenes/CU-01.png)

### HU-02 · CU-02

**Iniciar sesión**

Como usuario, quiero ingresar con el correo y la contraseña provisionados para acceder a las funciones de mi rol.

- Precondición. Cuenta provisionada y formulario abierto.
- Acción. Escribe las credenciales y selecciona Ingresar.
- Resultado y criterio de aceptación. El sistema crea una sesión y muestra el perfil correspondiente.
- Alternativa. Las credenciales incorrectas devuelven un mensaje genérico.

![Historia de usuario HU-02](sprint-1/historias-de-usuario/HU-02.png)

![Diagrama de caso de uso CU-02](sprint-1/casos-de-uso/imagenes/CU-02.png)

### HU-03 · CU-03

**Listar mis solicitudes**

Como solicitante, quiero ver las solicitudes que he reportado para saber cuáles siguen pendientes.

- Precondición. Sesión activa como solicitante.
- Acción. Abre Mis solicitudes.
- Resultado y criterio de aceptación. El sistema muestra solo tickets propios con número, asunto y estado.
- Alternativa. Si la lista está vacía, se muestra el estado vacío.

![Historia de usuario HU-03](sprint-1/historias-de-usuario/HU-03.png)

![Diagrama de caso de uso CU-03](sprint-1/casos-de-uso/imagenes/CU-03.png)

### HU-04 · CU-04

**Editar una solicitud abierta**

Como solicitante, quiero cambiar el asunto o la descripción de un ticket propio abierto para corregir el reporte inicial.

- Precondición. Ticket propio en Abierto.
- Acción. Abre el detalle, edita los campos y guarda.
- Resultado y criterio de aceptación. Los datos válidos y el evento de edición quedan registrados.
- Alternativa. Un cambio de estado concurrente impide guardar y deja el ticket intacto.

![Historia de usuario HU-04](sprint-1/historias-de-usuario/HU-04.png)

![Diagrama de caso de uso CU-04](sprint-1/casos-de-uso/imagenes/CU-04.png)

### HU-05 · CU-05

**Tomar un ticket abierto**

Como agente de soporte, quiero asignarme un ticket abierto de la cola para empezar su atención.

- Precondición. Sesión de agente y ticket Abierto.
- Acción. Abre el detalle y selecciona Tomar ticket.
- Resultado y criterio de aceptación. Queda asignado al agente y pasa a En atención en la misma transacción.
- Alternativa. Si otro agente lo tomó primero, se informa el conflicto.

![Historia de usuario HU-05](sprint-1/historias-de-usuario/HU-05.png)

![Diagrama de caso de uso CU-05](sprint-1/casos-de-uso/imagenes/CU-05.png)

### HU-06 · CU-06

**Solicitar una sugerencia**

Como agente asignado, quiero pedir una sugerencia de categoría para un ticket asignado para acelerar la clasificación.

- Precondición. Ticket en atención asignado al agente.
- Acción. Solicita la sugerencia en el detalle.
- Resultado y criterio de aceptación. Se muestra la categoría sugerida o una indicación de ausencia junto con su origen.
- Alternativa. El selector manual permanece disponible ante un fallo.

![Historia de usuario HU-06](sprint-1/historias-de-usuario/HU-06.png)

![Diagrama de caso de uso CU-06](sprint-1/casos-de-uso/imagenes/CU-06.png)

### HU-07 · CU-07

**Detectar asunto vacío**

Como solicitante, quiero recibir una indicación junto al asunto obligatorio para completar la información que falta.

- Precondición. Formulario abierto y descripción válida.
- Acción. Envía con el asunto vacío o compuesto solo por espacios.
- Resultado y criterio de aceptación. El asunto recibe un mensaje visible y se conserva la descripción.
- Alternativa. La validación de servidor rechaza el envío directo sin registrar ticket.

![Historia de usuario HU-07](sprint-1/historias-de-usuario/HU-07.png)

![Diagrama de caso de uso CU-07](sprint-1/casos-de-uso/imagenes/CU-07.png)

### HU-08 · CU-08

**Detectar descripción vacía**

Como solicitante, quiero recibir una indicación junto a la descripción obligatoria para completar la información que falta.

- Precondición. Formulario abierto y asunto válido.
- Acción. Envía con la descripción vacía o compuesta solo por espacios.
- Resultado y criterio de aceptación. La descripción recibe un mensaje visible y se conserva el asunto.
- Alternativa. Si los dos campos faltan, cada uno recibe su propio mensaje.

![Historia de usuario HU-08](sprint-1/historias-de-usuario/HU-08.png)

![Diagrama de caso de uso CU-08](sprint-1/casos-de-uso/imagenes/CU-08.png)

### HU-09 · CU-09

**Respetar los límites de texto**

Como solicitante, quiero saber si el asunto o la descripción exceden su límite para acortar el reporte a un tamaño aceptado.

- Precondición. Formulario abierto.
- Acción. Envía un asunto de más de 120 caracteres o una descripción de más de 2.000.
- Resultado y criterio de aceptación. Se rechaza el dato excedido y se identifica el campo.
- Alternativa. La longitud máxima exacta se acepta si el resto de datos es válido.

![Historia de usuario HU-09](sprint-1/historias-de-usuario/HU-09.png)

![Diagrama de caso de uso CU-09](sprint-1/casos-de-uso/imagenes/CU-09.png)

### HU-10 · CU-10

**Normalizar espacios exteriores**

Como solicitante, quiero registrar información limpia aunque copie texto con espacios exteriores para mantener legibles los tickets.

- Precondición. Formulario con texto y espacios exteriores.
- Acción. Envía una solicitud con datos válidos después de recortar.
- Resultado y criterio de aceptación. Se guardan asunto y descripción recortados.
- Alternativa. Un campo compuesto solo por espacios se trata como vacío.

![Historia de usuario HU-10](sprint-1/historias-de-usuario/HU-10.png)

![Diagrama de caso de uso CU-10](sprint-1/casos-de-uso/imagenes/CU-10.png)

### HU-11 · CU-11

**Confirmar la referencia**

Como solicitante, quiero ver el número y estado de la solicitud recién enviada para usar el número en el seguimiento.

- Precondición. Registro exitoso.
- Acción. Lee la confirmación que devuelve la interfaz.
- Resultado y criterio de aceptación. Se muestra un número HD asociado al ticket y el estado Abierto.
- Alternativa. Cada registro válido obtiene un identificador propio de la base.

![Historia de usuario HU-11](sprint-1/historias-de-usuario/HU-11.png)

![Diagrama de caso de uso CU-11](sprint-1/casos-de-uso/imagenes/CU-11.png)

### HU-12 · CU-12

**Exigir sesión para registrar**

Como visitante, quiero recibir indicación de iniciar sesión cuando no la tengo para usar el flujo con la cuenta correcta.

- Precondición. Sin sesión activa.
- Acción. Intenta abrir el flujo o invoca directamente el registro.
- Resultado y criterio de aceptación. El acceso exige sesión y la API responde 401.
- Alternativa. Ninguna solicitud se crea mientras falta la sesión.

![Historia de usuario HU-12](sprint-1/historias-de-usuario/HU-12.png)

![Diagrama de caso de uso CU-12](sprint-1/casos-de-uso/imagenes/CU-12.png)

### HU-13 · CU-13

**Restringir creación por rol**

Como agente de soporte, quiero recibir un aviso si intento registrar como agente para saber qué acciones permite mi rol.

- Precondición. Sesión activa como agente.
- Acción. Intenta la operación de crear una solicitud.
- Resultado y criterio de aceptación. La API devuelve 403 y conserva la cola sin un ticket nuevo.
- Alternativa. La interfaz del agente ofrece gestión de cola y omite el formulario de registro.

![Historia de usuario HU-13](sprint-1/historias-de-usuario/HU-13.png)

![Diagrama de caso de uso CU-13](sprint-1/casos-de-uso/imagenes/CU-13.png)

### HU-14 · CU-14

**Validar credenciales requeridas**

Como usuario, quiero identificar el campo de acceso que falta para completarlo sin repetir el formulario.

- Precondición. Formulario de ingreso abierto.
- Acción. Envía sin correo o contraseña.
- Resultado y criterio de aceptación. Cada campo faltante se señala y no se abre sesión.
- Alternativa. Si ambas entradas faltan se muestran ambas indicaciones.

![Historia de usuario HU-14](sprint-1/historias-de-usuario/HU-14.png)

![Diagrama de caso de uso CU-14](sprint-1/casos-de-uso/imagenes/CU-14.png)

### HU-15 · CU-15

**Mostrar error de ingreso**

Como usuario, quiero recibir un mensaje claro cuando los datos no coinciden para poder corregirlos.

- Precondición. Formulario de ingreso abierto.
- Acción. Envía un correo desconocido o una contraseña incorrecta.
- Resultado y criterio de aceptación. La API responde 401 con el mismo mensaje genérico.
- Alternativa. La persona queda en el formulario y puede corregir sus datos.

![Historia de usuario HU-15](sprint-1/historias-de-usuario/HU-15.png)

![Diagrama de caso de uso CU-15](sprint-1/casos-de-uso/imagenes/CU-15.png)

### HU-16 · CU-16

**Recuperar la sesión al recargar**

Como usuario, quiero volver a la vista de mi rol si mi sesión sigue activa para continuar mi trabajo.

- Precondición. Cookie de sesión vigente.
- Acción. Recarga la página.
- Resultado y criterio de aceptación. El cliente verifica la sesión y recupera la vista correspondiente.
- Alternativa. Una sesión vencida devuelve 401 y muestra el ingreso.

![Historia de usuario HU-16](sprint-1/historias-de-usuario/HU-16.png)

![Diagrama de caso de uso CU-16](sprint-1/casos-de-uso/imagenes/CU-16.png)

### HU-17 · CU-17

**Cerrar la sesión**

Como usuario, quiero salir de la mesa de ayuda al terminar para proteger mi acceso.

- Precondición. Sesión activa.
- Acción. Selecciona Cerrar sesión.
- Resultado y criterio de aceptación. Se elimina la sesión y vuelve el formulario de ingreso.
- Alternativa. Una petición posterior a un recurso protegido requiere otra sesión.

![Historia de usuario HU-17](sprint-1/historias-de-usuario/HU-17.png)

![Diagrama de caso de uso CU-17](sprint-1/casos-de-uso/imagenes/CU-17.png)

### HU-18 · CU-18

**Limitar intentos fallidos**

Como usuario, quiero recibir una indicación si se agotaron los intentos de acceso para saber cuándo reintentar.

- Precondición. Se alcanzó el límite de intentos para el cliente.
- Acción. Vuelve a intentar el ingreso durante la ventana de bloqueo.
- Resultado y criterio de aceptación. La API responde 429 y omite la creación de sesión.
- Alternativa. Vencida la ventana vuelve a admitirse un intento normal.

![Historia de usuario HU-18](sprint-1/historias-de-usuario/HU-18.png)

![Diagrama de caso de uso CU-18](sprint-1/casos-de-uso/imagenes/CU-18.png)

### HU-19 · CU-19

**Entender la lista vacía**

Como solicitante, quiero ver por qué la lista no contiene resultados para saber que puedo registrar o cambiar el filtro.

- Precondición. Cuenta sin tickets para el filtro activo.
- Acción. Abre Mis solicitudes o cambia el filtro.
- Resultado y criterio de aceptación. La interfaz comunica que no se encontraron solicitudes.
- Alternativa. Un error de consulta requiere un mensaje diferente al estado vacío.
- Verificación. Se comprobaron el aviso, el reintento con teclado y la protección frente a respuestas tardías. [Evidencia del Sprint 4](sprint-4.md#evidencia-de-verificación-y-despliegue-local)
](sprint-1/historias-de-usuario/### HU-19 · CU-19

**Entender la lista vacía**

Como solicitante, quiero ver por qué la lista no contiene resultados para saber que puedo registrar o cambiar el filtro.

- Precondición. Cuenta sin tickets para el filtro activo.
- Acción. Abre Mis solicitudes o cambia el filtro.
- Resultado y criterio de aceptación. La interfaz comunica que no se encontraron solicitudes.
- Alternativa. Un error de consulta requiere un mensaje diferente al estado vacío.
- Verificación. Se comprobaron el aviso, el reintento con teclado y la protección frente a respuestas tardías. [Evidencia del Sprint 4](sprint-4.md#evidencia-de-verificación-y-despliegue-local)
.png)

![Historia de usuario HU-19](sprint-1/historias-de-usuario/HU-19.png)

![Diagrama de caso de uso CU-19](sprint-1/casos-de-uso/imagenes/CU-19.png)

### HU-20 · CU-20

**Filtrar por estado**

Como solicitante, quiero ver solo mis tickets con el estado elegido para localizar los que necesito revisar.

- Precondición. Al menos un ticket propio.
- Acción. Selecciona un estado del catálogo.
- Resultado y criterio de aceptación. La consulta muestra solo tickets propios que cumplen el filtro.
- Alternativa. Al elegir Todos se vuelve a consultar el conjunto de la cuenta.

![Historia de usuario HU-20](sprint-1/historias-de-usuario/HU-20.png)

![Diagrama de caso de uso CU-20](sprint-1/casos-de-uso/imagenes/CU-20.png)

### HU-21 · CU-21

**Consultar el detalle propio**

Como solicitante, quiero leer la información completa de un ticket mío para verificar lo que se reportó.

- Precondición. Ticket propio existente.
- Acción. Selecciona Ver detalle.
- Resultado y criterio de aceptación. Ve número, asunto, descripción, estado y los datos aplicables al ticket.
- Alternativa. Si desaparece el recurso, la API comunica que no lo encontró.

![Historia de usuario HU-21](sprint-1/historias-de-usuario/HU-21.png)

![Diagrama de caso de uso CU-21](sprint-1/casos-de-uso/imagenes/CU-21.png)

### HU-22 · CU-22

**Consultar el historial**

Como solicitante, quiero ver los eventos asociados a mi ticket para entender cómo avanzó la atención.

- Precondición. Ticket propio con eventos.
- Acción. Abre el detalle y recorre el historial.
- Resultado y criterio de aceptación. Se muestran las acciones existentes, con actor y fecha, en orden cronológico.
- Alternativa. El historial solo se entrega a un usuario autorizado.

![Historia de usuario HU-22](sprint-1/historias-de-usuario/HU-22.png)

![Diagrama de caso de uso CU-22](sprint-1/casos-de-uso/imagenes/CU-22.png)

### HU-23 · CU-23

**Restringir el detalle ajeno**

Como solicitante, quiero que otra cuenta no pueda leer mi solicitud para proteger el contenido reportado.

- Precondición. Dos cuentas y un ticket que pertenece a otra.
- Acción. Consulta el detalle de la solicitud ajena.
- Resultado y criterio de aceptación. La API niega el acceso y omite el contenido y el historial.
- Alternativa. La cola del rol agente se rige por permisos independientes.

![Historia de usuario HU-23](sprint-1/historias-de-usuario/HU-23.png)

![Diagrama de caso de uso CU-23](sprint-1/casos-de-uso/imagenes/CU-23.png)

### HU-24 · CU-24

**Cancelar una solicitud abierta**

Como solicitante, quiero cancelar un ticket propio que aún no se atiende para informar que ya no necesito soporte.

- Precondición. Ticket propio Abierto.
- Acción. Confirma Cancelar solicitud.
- Resultado y criterio de aceptación. El ticket pasa a Cancelado y queda un evento de historial.
- Alternativa. Si abandona la confirmación, el estado permanece Abierto.

![Historia de usuario HU-24](sprint-1/historias-de-usuario/HU-24.png)

![Diagrama de caso de uso CU-24](sprint-1/casos-de-uso/imagenes/CU-24.png)

### HU-25 · CU-25

**Consultar el ticket cancelado**

Como solicitante, quiero seguir teniendo una referencia del ticket que cancelé para verificar que quedó cerrado.

- Precondición. Cancelación aplicada.
- Acción. Consulta el listado o el detalle.
- Resultado y criterio de aceptación. El registro permanece visible con su estado Cancelado.
- Alternativa. El filtro de activos puede excluirlo sin eliminar el registro.

![Historia de usuario HU-25](sprint-1/historias-de-usuario/HU-25.png)

![Diagrama de caso de uso CU-25](sprint-1/casos-de-uso/imagenes/CU-25.png)

### HU-26 · CU-26

**Restringir edición en atención**

Como solicitante, quiero saber si el ticket ya no admite cambios de texto para respetar una atención iniciada.

- Precondición. Ticket propio En atención.
- Acción. Intenta editar asunto o descripción.
- Resultado y criterio de aceptación. La API devuelve conflicto y conserva los datos anteriores.
- Alternativa. Las opciones de edición se ofrecen mientras el ticket está Abierto.

![Historia de usuario HU-26](sprint-1/historias-de-usuario/HU-26.png)

![Diagrama de caso de uso CU-26](sprint-1/casos-de-uso/imagenes/CU-26.png)

### HU-27 · CU-27

**Restringir cancelación en atención**

Como solicitante, quiero saber si el ticket pasó a manos del agente para evitar una cancelación fuera del flujo.

- Precondición. Ticket propio En atención.
- Acción. Intenta cancelar la solicitud.
- Resultado y criterio de aceptación. La API devuelve conflicto y conserva el ticket en atención.
- Alternativa. La acción está disponible para tickets propios Abiertos.

![Historia de usuario HU-27](sprint-1/historias-de-usuario/HU-27.png)

![Diagrama de caso de uso CU-27](sprint-1/casos-de-uso/imagenes/CU-27.png)

### HU-28 · CU-28

**Validar datos al editar**

Como solicitante, quiero recibir indicaciones cuando edito con texto vacío o demasiado largo para corregir los datos manteniendo la versión anterior.

- Precondición. Edición de ticket propio abierto.
- Acción. Intenta guardar un campo inválido.
- Resultado y criterio de aceptación. Se indica el campo y se conserva la versión persistida.
- Alternativa. Al corregir el formulario se puede guardar dentro de los límites.

![Historia de usuario HU-28](sprint-1/historias-de-usuario/HU-28.png)

![Diagrama de caso de uso CU-28](sprint-1/casos-de-uso/imagenes/CU-28.png)

### HU-29 · CU-29

**Consultar la cola**

Como agente de soporte, quiero ver las solicitudes del equipo con su estado para identificar tareas pendientes.

- Precondición. Sesión activa como agente.
- Acción. Abre la cola de atención.
- Resultado y criterio de aceptación. Se muestran solicitudes, estados y un acceso al detalle.
- Alternativa. Si no hay resultados, se comunica el estado vacío de la cola.

![Historia de usuario HU-29](sprint-1/historias-de-usuario/HU-29.png)

![Diagrama de caso de uso CU-29](sprint-1/casos-de-uso/imagenes/CU-29.png)

### HU-30 · CU-30

**Filtrar la cola**

Como agente de soporte, quiero consultar la cola por estado para priorizar las solicitudes abiertas o en atención.

- Precondición. Cola disponible.
- Acción. Selecciona un estado del catálogo.
- Resultado y criterio de aceptación. Se muestran los tickets que cumplen el filtro elegido.
- Alternativa. Si cambia el filtro a Todos vuelve a mostrarse el conjunto completo.

![Historia de usuario HU-30](sprint-1/historias-de-usuario/HU-30.png)

![Diagrama de caso de uso CU-30](sprint-1/casos-de-uso/imagenes/CU-30.png)

### HU-31 · CU-31

**Evitar doble asignación**

Como agente de soporte, quiero que dos agentes no se asignen el mismo ticket para mantener un único responsable.

- Precondición. Ticket abierto y dos agentes activos.
- Acción. Ambos intentan tomarlo de forma concurrente.
- Resultado y criterio de aceptación. Una transacción gana y la otra recibe 409.
- Alternativa. El historial conserva un solo evento de asignación exitosa.

![Historia de usuario HU-31](sprint-1/historias-de-usuario/HU-31.png)

![Diagrama de caso de uso CU-31](sprint-1/casos-de-uso/imagenes/CU-31.png)

### HU-32 · CU-32

**Identificar al responsable**

Como agente de soporte, quiero ver el agente asignado y el estado actual para entender quién atiende el ticket.

- Precondición. Ticket en atención con asignación.
- Acción. Abre el detalle.
- Resultado y criterio de aceptación. Se muestra el responsable o su referencia y el estado En atención.
- Alternativa. Si el agente no está asignado, la interfaz indica la restricción de acciones.

![Historia de usuario HU-32](sprint-1/historias-de-usuario/HU-32.png)

![Diagrama de caso de uso CU-32](sprint-1/casos-de-uso/imagenes/CU-32.png)

### HU-33 · CU-33

**Resolver un ticket**

Como agente asignado, quiero marcar como resuelto un ticket que estoy atendiendo para cerrar el trabajo de soporte.

- Precondición. Ticket en atención asignado al agente.
- Acción. Confirma marcar como Resuelto.
- Resultado y criterio de aceptación. El estado cambia a Resuelto y se registra el evento.
- Alternativa. Cancelar la confirmación conserva el estado En atención.

![Historia de usuario HU-33](sprint-1/historias-de-usuario/HU-33.png)

![Diagrama de caso de uso CU-33](sprint-1/casos-de-uso/imagenes/CU-33.png)

### HU-34 · CU-34

**Restringir la gestión ajena**

Como agente de soporte, quiero saber que mi cuenta no puede categorizar o resolver un ticket ajeno para evitar cambios de otro responsable.

- Precondición. Ticket en atención asignado a otro agente.
- Acción. Intenta guardar categoría o resolverlo.
- Resultado y criterio de aceptación. La API devuelve 403 y conserva los datos y el estado.
- Alternativa. La persona asignada mantiene las acciones habilitadas.

![Historia de usuario HU-34](sprint-1/historias-de-usuario/HU-34.png)

![Diagrama de caso de uso CU-34](sprint-1/casos-de-uso/imagenes/CU-34.png)

### HU-35 · CU-35

**Conservar la trazabilidad**

Como agente de soporte, quiero consultar quién hizo cada cambio de atención para identificar acciones y secuencia.

- Precondición. Ticket con cambios de estado o categoría.
- Acción. Abre el historial después de las operaciones.
- Resultado y criterio de aceptación. Se muestran eventos con actor, acción y fecha ordenada.
- Alternativa. Si falla la escritura de un evento, la actualización asociada se revierte.

![Historia de usuario HU-35](sprint-1/historias-de-usuario/HU-35.png)

![Diagrama de caso de uso CU-35](sprint-1/casos-de-uso/imagenes/CU-35.png)

### HU-36 · CU-36

**Exigir condición para sugerir**

Como agente asignado, quiero obtener sugerencias solo durante la atención que tengo asignada para respetar el permiso de uso de datos.

- Precondición. Sesión activa y ticket existente.
- Acción. Invoca sugerencia sobre un ticket abierto o asignado a otra cuenta.
- Resultado y criterio de aceptación. Se rechaza por estado o permiso y no se solicita clasificación.
- Alternativa. La cuenta asignada con estado En atención sí puede solicitarla.

![Historia de usuario HU-36](sprint-1/historias-de-usuario/HU-36.png)

![Diagrama de caso de uso CU-36](sprint-1/casos-de-uso/imagenes/CU-36.png)

### HU-37 · CU-37

**Identificar el origen**

Como agente asignado, quiero saber si la categoría proviene de la demostración local o de Gemini para interpretar el resultado correctamente.

- Precondición. Sugerencia disponible.
- Acción. Lee la respuesta y su etiqueta en la interfaz.
- Resultado y criterio de aceptación. La sugerencia del catálogo se acompaña de su origen.
- Alternativa. Si el proveedor se abstiene se informa que puede escoger manualmente.

![Historia de usuario HU-37](sprint-1/historias-de-usuario/HU-37.png)

![Diagrama de caso de uso CU-37](sprint-1/casos-de-uso/imagenes/CU-37.png)

### HU-38 · CU-38

**Abstenerse ante ambigüedad**

Como agente asignado, quiero que la función pueda devolver ninguna categoría para decidir con más contexto cuando la señal es débil.

- Precondición. Ticket con texto ambiguo o insuficiente.
- Acción. Solicita la categoría.
- Resultado y criterio de aceptación. En modo local se informa ausencia de sugerencia y el selector queda habilitado.
- Alternativa. Si hay una señal unívoca se propone una categoría y aún requiere confirmación.

![Historia de usuario HU-38](sprint-1/historias-de-usuario/HU-38.png)

![Diagrama de caso de uso CU-38](sprint-1/casos-de-uso/imagenes/CU-38.png)

### HU-39 · CU-39

**Confirmar de forma explícita**

Como agente asignado, quiero guardar la categoría que elijo luego de revisar la sugerencia para conservar la decisión humana.

- Precondición. Ticket asignado En atención.
- Acción. Solicita sugerencia, elige una categoría y confirma.
- Resultado y criterio de aceptación. Solo la confirmación cambia la categoría y añade el evento.
- Alternativa. Cambiar el selector sin confirmar mantiene el dato almacenado.

![Historia de usuario HU-39](sprint-1/historias-de-usuario/HU-39.png)

![Diagrama de caso de uso CU-39](sprint-1/casos-de-uso/imagenes/CU-39.png)

### HU-40 · CU-40

**Clasificar ante fallo del proveedor**

Como agente asignado, quiero poder escoger manualmente si falla la sugerencia para continuar atendiendo sin interrupción.

- Precondición. Proveedor simulado con error, timeout o salida inválida.
- Acción. Solicita sugerencia y luego elige una categoría.
- Resultado y criterio de aceptación. La API devuelve ausencia controlada y la selección manual se puede confirmar.
- Alternativa. Si el agente deja de clasificar antes de confirmar, se conserva la categoría anterior.

![Historia de usuario HU-40](sprint-1/historias-de-usuario/HU-40.png)

![Diagrama de caso de uso CU-40](sprint-1/casos-de-uso/imagenes/CU-40.png)

### HU-41 · CU-41

**Validar el catálogo permitido**

Como agente asignado, quiero recibir un aviso si se intenta guardar una categoría inválida para mantener categorías coherentes en la cola.

- Precondición. Ticket asignado En atención.
- Acción. Intenta guardar un valor ajeno al catálogo.
- Resultado y criterio de aceptación. La API devuelve 400 y la categoría anterior se conserva.
- Alternativa. Con una opción del catálogo se permite confirmar la decisión.

![Historia de usuario HU-41](sprint-1/historias-de-usuario/HU-41.png)

![Diagrama de caso de uso CU-41](sprint-1/casos-de-uso/imagenes/CU-41.png)

### HU-42 · CU-42

**Reflejar el resultado de atención**

Como solicitante, quiero ver el estado tras resolver mi ticket para conocer el cierre de mi solicitud.

- Precondición. Ticket propio ya resuelto por su agente.
- Acción. Vuelve a consultar el detalle.
- Resultado y criterio de aceptación. Se ve el estado Resuelto y el evento de resolución.
- Alternativa. Si sigue en atención se muestra su estado actual sin anticipar el cierre.

## Entrega final

**ENT-04**. Verificar la aplicación integrada, documentar el despliegue y preparar la sustentación. El PR final a `main` está sujeto al cierre acordado de los cuatro sprints.

![Historia de usuario HU-42](sprint-1/historias-de-usuario/HU-42.png)

![Diagrama de caso de uso CU-42](sprint-1/casos-de-uso/imagenes/CU-42.png)
