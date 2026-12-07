# SRS · Help Desk con IA · Equipo 5

Versión v1.2 · Línea base consolidada de los Sprints 1 a 4 (7 de diciembre de 2026) · Incluye registro público de cuentas Solicitante (`POST /api/auth/register`), diagramas generales, las 42 imágenes de Historias de Usuario (`HU-01` a `HU-42`) y las 42 imágenes de Casos de Uso (`CU-01` a `CU-42`).

## Problema y alcance

El equipo parte de la hipótesis de que las solicitudes llegan por varios canales y cuesta identificar las pendientes, quién las atiende y cómo se resolvieron. El MVP centraliza el registro de usuarios Solicitante, la creación de tickets, el seguimiento y los cambios de estado. Durante la formación se utilizarán cuentas y tickets ficticios. Adjuntos, notificaciones, creación pública de agentes, reglas SLA y gestión multiequipo quedan fuera del MVP.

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

## Diagramas generales del sistema (PNG)

### Arquitectura de componentes
![Arquitectura de componentes](sprint-1/diagramas-generales/08-Arquitectura.png)

### Modelo Entidad-Relación (MER) físico en PostgreSQL (5 tablas, 12 índices, trigger y 3 vistas)
![MER físico PostgreSQL](sprint-2/base-de-datos/MER-help-desk-postgresql.png)

### Mapa general de casos de uso
![Mapa general de casos de uso](sprint-1/diagramas-generales/01-Mapa-de-casos.png)

### Diagrama de clases del dominio
![Diagrama de clases del dominio](sprint-1/diagramas-generales/10-Clases-del-dominio.png)

---

## Trazabilidad visual completa: 42 Historias de Usuario y 42 Casos de Uso (RF-07 a RF-48)

Cada requisito detallado se respalda con su **imagen de Historia de Usuario** (`docs/sprint-1/historias-de-usuario/HU-xx.png`) y su **imagen de Diagrama de Caso de Uso** (`docs/sprint-1/casos-de-uso/imagenes/CU-xx.png`), reflejadas de forma idéntica en el documento Word [01-SRS.docx](sprint-1/01-SRS.docx).

### RF-07 · HU-01 / CU-01 — Registrar una solicitud

**Prioridad:** `P1` · **Familia / Requisito:** `RF-01 / RF-07` · **Área:** `Registro`

![Historia de usuario HU-01 - Registrar una solicitud](sprint-1/historias-de-usuario/HU-01.png)

![Diagrama de caso de uso CU-01 - Registrar una solicitud](sprint-1/casos-de-uso/imagenes/CU-01.png)

### RF-08 · HU-02 / CU-02 — Iniciar sesión

**Prioridad:** `P1` · **Familia / Requisito:** `RF-02 / RF-08` · **Área:** `Sesión`

![Historia de usuario HU-02 - Iniciar sesión](sprint-1/historias-de-usuario/HU-02.png)

![Diagrama de caso de uso CU-02 - Iniciar sesión](sprint-1/casos-de-uso/imagenes/CU-02.png)

### RF-09 · HU-03 / CU-03 — Listar mis solicitudes

**Prioridad:** `P1` · **Familia / Requisito:** `RF-03 / RF-09` · **Área:** `Seguimiento`

![Historia de usuario HU-03 - Listar mis solicitudes](sprint-1/historias-de-usuario/HU-03.png)

![Diagrama de caso de uso CU-03 - Listar mis solicitudes](sprint-1/casos-de-uso/imagenes/CU-03.png)

### RF-10 · HU-04 / CU-04 — Editar una solicitud abierta

**Prioridad:** `P1` · **Familia / Requisito:** `RF-04 / RF-10` · **Área:** `Edición y cancelación`

![Historia de usuario HU-04 - Editar una solicitud abierta](sprint-1/historias-de-usuario/HU-04.png)

![Diagrama de caso de uso CU-04 - Editar una solicitud abierta](sprint-1/casos-de-uso/imagenes/CU-04.png)

### RF-11 · HU-05 / CU-05 — Tomar un ticket abierto

**Prioridad:** `P1` · **Familia / Requisito:** `RF-05 / RF-11` · **Área:** `Atención`

![Historia de usuario HU-05 - Tomar un ticket abierto](sprint-1/historias-de-usuario/HU-05.png)

![Diagrama de caso de uso CU-05 - Tomar un ticket abierto](sprint-1/casos-de-uso/imagenes/CU-05.png)

### RF-12 · HU-06 / CU-06 — Solicitar una sugerencia

**Prioridad:** `P2` · **Familia / Requisito:** `RF-06 / RF-12` · **Área:** `Categoría e IA`

![Historia de usuario HU-06 - Solicitar una sugerencia](sprint-1/historias-de-usuario/HU-06.png)

![Diagrama de caso de uso CU-06 - Solicitar una sugerencia](sprint-1/casos-de-uso/imagenes/CU-06.png)

### RF-13 · HU-07 / CU-07 — Detectar asunto vacío

**Prioridad:** `P1` · **Familia / Requisito:** `RF-01 / RF-13` · **Área:** `Registro`

![Historia de usuario HU-07 - Detectar asunto vacío](sprint-1/historias-de-usuario/HU-07.png)

![Diagrama de caso de uso CU-07 - Detectar asunto vacío](sprint-1/casos-de-uso/imagenes/CU-07.png)

### RF-14 · HU-08 / CU-08 — Detectar descripción vacía

**Prioridad:** `P1` · **Familia / Requisito:** `RF-01 / RF-14` · **Área:** `Registro`

![Historia de usuario HU-08 - Detectar descripción vacía](sprint-1/historias-de-usuario/HU-08.png)

![Diagrama de caso de uso CU-08 - Detectar descripción vacía](sprint-1/casos-de-uso/imagenes/CU-08.png)

### RF-15 · HU-09 / CU-09 — Respetar los límites de texto

**Prioridad:** `P1` · **Familia / Requisito:** `RF-01 / RF-15` · **Área:** `Registro`

![Historia de usuario HU-09 - Respetar los límites de texto](sprint-1/historias-de-usuario/HU-09.png)

![Diagrama de caso de uso CU-09 - Respetar los límites de texto](sprint-1/casos-de-uso/imagenes/CU-09.png)

### RF-16 · HU-10 / CU-10 — Normalizar espacios exteriores

**Prioridad:** `P1` · **Familia / Requisito:** `RF-01 / RF-16` · **Área:** `Registro`

![Historia de usuario HU-10 - Normalizar espacios exteriores](sprint-1/historias-de-usuario/HU-10.png)

![Diagrama de caso de uso CU-10 - Normalizar espacios exteriores](sprint-1/casos-de-uso/imagenes/CU-10.png)

### RF-17 · HU-11 / CU-11 — Confirmar la referencia

**Prioridad:** `P1` · **Familia / Requisito:** `RF-01 / RF-17` · **Área:** `Registro`

![Historia de usuario HU-11 - Confirmar la referencia](sprint-1/historias-de-usuario/HU-11.png)

![Diagrama de caso de uso CU-11 - Confirmar la referencia](sprint-1/casos-de-uso/imagenes/CU-11.png)

### RF-18 · HU-12 / CU-12 — Exigir sesión para registrar

**Prioridad:** `P1` · **Familia / Requisito:** `RF-02 / RF-18` · **Área:** `Registro`

![Historia de usuario HU-12 - Exigir sesión para registrar](sprint-1/historias-de-usuario/HU-12.png)

![Diagrama de caso de uso CU-12 - Exigir sesión para registrar](sprint-1/casos-de-uso/imagenes/CU-12.png)

### RF-19 · HU-13 / CU-13 — Restringir creación por rol

**Prioridad:** `P1` · **Familia / Requisito:** `RF-02 / RF-19` · **Área:** `Registro`

![Historia de usuario HU-13 - Restringir creación por rol](sprint-1/historias-de-usuario/HU-13.png)

![Diagrama de caso de uso CU-13 - Restringir creación por rol](sprint-1/casos-de-uso/imagenes/CU-13.png)

### RF-20 · HU-14 / CU-14 — Validar credenciales requeridas

**Prioridad:** `P1` · **Familia / Requisito:** `RF-02 / RF-20` · **Área:** `Sesión`

![Historia de usuario HU-14 - Validar credenciales requeridas](sprint-1/historias-de-usuario/HU-14.png)

![Diagrama de caso de uso CU-14 - Validar credenciales requeridas](sprint-1/casos-de-uso/imagenes/CU-14.png)

### RF-21 · HU-15 / CU-15 — Mostrar error de ingreso

**Prioridad:** `P1` · **Familia / Requisito:** `RF-02 / RF-21` · **Área:** `Sesión`

![Historia de usuario HU-15 - Mostrar error de ingreso](sprint-1/historias-de-usuario/HU-15.png)

![Diagrama de caso de uso CU-15 - Mostrar error de ingreso](sprint-1/casos-de-uso/imagenes/CU-15.png)

### RF-22 · HU-16 / CU-16 — Recuperar la sesión al recargar

**Prioridad:** `P1` · **Familia / Requisito:** `RF-02 / RF-22` · **Área:** `Sesión`

![Historia de usuario HU-16 - Recuperar la sesión al recargar](sprint-1/historias-de-usuario/HU-16.png)

![Diagrama de caso de uso CU-16 - Recuperar la sesión al recargar](sprint-1/casos-de-uso/imagenes/CU-16.png)

### RF-23 · HU-17 / CU-17 — Cerrar la sesión

**Prioridad:** `P1` · **Familia / Requisito:** `RF-02 / RF-23` · **Área:** `Sesión`

![Historia de usuario HU-17 - Cerrar la sesión](sprint-1/historias-de-usuario/HU-17.png)

![Diagrama de caso de uso CU-17 - Cerrar la sesión](sprint-1/casos-de-uso/imagenes/CU-17.png)

### RF-24 · HU-18 / CU-18 — Limitar intentos fallidos

**Prioridad:** `P1` · **Familia / Requisito:** `RF-02 / RF-24` · **Área:** `Sesión`

![Historia de usuario HU-18 - Limitar intentos fallidos](sprint-1/historias-de-usuario/HU-18.png)

![Diagrama de caso de uso CU-18 - Limitar intentos fallidos](sprint-1/casos-de-uso/imagenes/CU-18.png)

### RF-25 · HU-19 / CU-19 — Entender la lista vacía

**Prioridad:** `P1` · **Familia / Requisito:** `RF-03 / RF-25` · **Área:** `Seguimiento`

![Historia de usuario HU-19 - Entender la lista vacía](sprint-1/historias-de-usuario/HU-19.png)

![Diagrama de caso de uso CU-19 - Entender la lista vacía](sprint-1/casos-de-uso/imagenes/CU-19.png)

### RF-26 · HU-20 / CU-20 — Filtrar por estado

**Prioridad:** `P1` · **Familia / Requisito:** `RF-03 / RF-26` · **Área:** `Seguimiento`

![Historia de usuario HU-20 - Filtrar por estado](sprint-1/historias-de-usuario/HU-20.png)

![Diagrama de caso de uso CU-20 - Filtrar por estado](sprint-1/casos-de-uso/imagenes/CU-20.png)

### RF-27 · HU-21 / CU-21 — Consultar el detalle propio

**Prioridad:** `P1` · **Familia / Requisito:** `RF-03 / RF-27` · **Área:** `Seguimiento`

![Historia de usuario HU-21 - Consultar el detalle propio](sprint-1/historias-de-usuario/HU-21.png)

![Diagrama de caso de uso CU-21 - Consultar el detalle propio](sprint-1/casos-de-uso/imagenes/CU-21.png)

### RF-28 · HU-22 / CU-22 — Consultar el historial

**Prioridad:** `P1` · **Familia / Requisito:** `RF-03 / RF-28` · **Área:** `Seguimiento`

![Historia de usuario HU-22 - Consultar el historial](sprint-1/historias-de-usuario/HU-22.png)

![Diagrama de caso de uso CU-22 - Consultar el historial](sprint-1/casos-de-uso/imagenes/CU-22.png)

### RF-29 · HU-23 / CU-23 — Restringir el detalle ajeno

**Prioridad:** `P1` · **Familia / Requisito:** `RF-03 / RF-29` · **Área:** `Seguimiento`

![Historia de usuario HU-23 - Restringir el detalle ajeno](sprint-1/historias-de-usuario/HU-23.png)

![Diagrama de caso de uso CU-23 - Restringir el detalle ajeno](sprint-1/casos-de-uso/imagenes/CU-23.png)

### RF-30 · HU-24 / CU-24 — Cancelar una solicitud abierta

**Prioridad:** `P1` · **Familia / Requisito:** `RF-04 / RF-30` · **Área:** `Edición y cancelación`

![Historia de usuario HU-24 - Cancelar una solicitud abierta](sprint-1/historias-de-usuario/HU-24.png)

![Diagrama de caso de uso CU-24 - Cancelar una solicitud abierta](sprint-1/casos-de-uso/imagenes/CU-24.png)

### RF-31 · HU-25 / CU-25 — Consultar el ticket cancelado

**Prioridad:** `P2` · **Familia / Requisito:** `RF-04 / RF-31` · **Área:** `Edición y cancelación`

![Historia de usuario HU-25 - Consultar el ticket cancelado](sprint-1/historias-de-usuario/HU-25.png)

![Diagrama de caso de uso CU-25 - Consultar el ticket cancelado](sprint-1/casos-de-uso/imagenes/CU-25.png)

### RF-32 · HU-26 / CU-26 — Restringir edición en atención

**Prioridad:** `P2` · **Familia / Requisito:** `RF-04 / RF-32` · **Área:** `Edición y cancelación`

![Historia de usuario HU-26 - Restringir edición en atención](sprint-1/historias-de-usuario/HU-26.png)

![Diagrama de caso de uso CU-26 - Restringir edición en atención](sprint-1/casos-de-uso/imagenes/CU-26.png)

### RF-33 · HU-27 / CU-27 — Restringir cancelación en atención

**Prioridad:** `P2` · **Familia / Requisito:** `RF-04 / RF-33` · **Área:** `Edición y cancelación`

![Historia de usuario HU-27 - Restringir cancelación en atención](sprint-1/historias-de-usuario/HU-27.png)

![Diagrama de caso de uso CU-27 - Restringir cancelación en atención](sprint-1/casos-de-uso/imagenes/CU-27.png)

### RF-34 · HU-28 / CU-28 — Validar datos al editar

**Prioridad:** `P2` · **Familia / Requisito:** `RF-04 / RF-34` · **Área:** `Edición y cancelación`

![Historia de usuario HU-28 - Validar datos al editar](sprint-1/historias-de-usuario/HU-28.png)

![Diagrama de caso de uso CU-28 - Validar datos al editar](sprint-1/casos-de-uso/imagenes/CU-28.png)

### RF-35 · HU-29 / CU-29 — Consultar la cola

**Prioridad:** `P2` · **Familia / Requisito:** `RF-05 / RF-35` · **Área:** `Atención`

![Historia de usuario HU-29 - Consultar la cola](sprint-1/historias-de-usuario/HU-29.png)

![Diagrama de caso de uso CU-29 - Consultar la cola](sprint-1/casos-de-uso/imagenes/CU-29.png)

### RF-36 · HU-30 / CU-30 — Filtrar la cola

**Prioridad:** `P2` · **Familia / Requisito:** `RF-03 / RF-36` · **Área:** `Atención`

![Historia de usuario HU-30 - Filtrar la cola](sprint-1/historias-de-usuario/HU-30.png)

![Diagrama de caso de uso CU-30 - Filtrar la cola](sprint-1/casos-de-uso/imagenes/CU-30.png)

### RF-37 · HU-31 / CU-31 — Evitar doble asignación

**Prioridad:** `P2` · **Familia / Requisito:** `RF-05 / RF-37` · **Área:** `Atención`

![Historia de usuario HU-31 - Evitar doble asignación](sprint-1/historias-de-usuario/HU-31.png)

![Diagrama de caso de uso CU-31 - Evitar doble asignación](sprint-1/casos-de-uso/imagenes/CU-31.png)

### RF-38 · HU-32 / CU-32 — Identificar al responsable

**Prioridad:** `P2` · **Familia / Requisito:** `RF-05 / RF-38` · **Área:** `Atención`

![Historia de usuario HU-32 - Identificar al responsable](sprint-1/historias-de-usuario/HU-32.png)

![Diagrama de caso de uso CU-32 - Identificar al responsable](sprint-1/casos-de-uso/imagenes/CU-32.png)

### RF-39 · HU-33 / CU-33 — Resolver un ticket

**Prioridad:** `P2` · **Familia / Requisito:** `RF-05 / RF-39` · **Área:** `Atención`

![Historia de usuario HU-33 - Resolver un ticket](sprint-1/historias-de-usuario/HU-33.png)

![Diagrama de caso de uso CU-33 - Resolver un ticket](sprint-1/casos-de-uso/imagenes/CU-33.png)

### RF-40 · HU-34 / CU-34 — Restringir la gestión ajena

**Prioridad:** `P2` · **Familia / Requisito:** `RF-05 / RF-40` · **Área:** `Atención`

![Historia de usuario HU-34 - Restringir la gestión ajena](sprint-1/historias-de-usuario/HU-34.png)

![Diagrama de caso de uso CU-34 - Restringir la gestión ajena](sprint-1/casos-de-uso/imagenes/CU-34.png)

### RF-41 · HU-35 / CU-35 — Conservar la trazabilidad

**Prioridad:** `P2` · **Familia / Requisito:** `RF-05 / RF-41` · **Área:** `Atención`

![Historia de usuario HU-35 - Conservar la trazabilidad](sprint-1/historias-de-usuario/HU-35.png)

![Diagrama de caso de uso CU-35 - Conservar la trazabilidad](sprint-1/casos-de-uso/imagenes/CU-35.png)

### RF-42 · HU-36 / CU-36 — Exigir condición para sugerir

**Prioridad:** `P2` · **Familia / Requisito:** `RF-06 / RF-42` · **Área:** `Categoría e IA`

![Historia de usuario HU-36 - Exigir condición para sugerir](sprint-1/historias-de-usuario/HU-36.png)

![Diagrama de caso de uso CU-36 - Exigir condición para sugerir](sprint-1/casos-de-uso/imagenes/CU-36.png)

### RF-43 · HU-37 / CU-37 — Identificar el origen

**Prioridad:** `P2` · **Familia / Requisito:** `RF-06 / RF-43` · **Área:** `Categoría e IA`

![Historia de usuario HU-37 - Identificar el origen](sprint-1/historias-de-usuario/HU-37.png)

![Diagrama de caso de uso CU-37 - Identificar el origen](sprint-1/casos-de-uso/imagenes/CU-37.png)

### RF-44 · HU-38 / CU-38 — Abstenerse ante ambigüedad

**Prioridad:** `P2` · **Familia / Requisito:** `RF-06 / RF-44` · **Área:** `Categoría e IA`

![Historia de usuario HU-38 - Abstenerse ante ambigüedad](sprint-1/historias-de-usuario/HU-38.png)

![Diagrama de caso de uso CU-38 - Abstenerse ante ambigüedad](sprint-1/casos-de-uso/imagenes/CU-38.png)

### RF-45 · HU-39 / CU-39 — Confirmar de forma explícita

**Prioridad:** `P2` · **Familia / Requisito:** `RF-06 / RF-45` · **Área:** `Categoría e IA`

![Historia de usuario HU-39 - Confirmar de forma explícita](sprint-1/historias-de-usuario/HU-39.png)

![Diagrama de caso de uso CU-39 - Confirmar de forma explícita](sprint-1/casos-de-uso/imagenes/CU-39.png)

### RF-46 · HU-40 / CU-40 — Clasificar ante fallo del proveedor

**Prioridad:** `P2` · **Familia / Requisito:** `RF-06 / RF-46` · **Área:** `Categoría e IA`

![Historia de usuario HU-40 - Clasificar ante fallo del proveedor](sprint-1/historias-de-usuario/HU-40.png)

![Diagrama de caso de uso CU-40 - Clasificar ante fallo del proveedor](sprint-1/casos-de-uso/imagenes/CU-40.png)

### RF-47 · HU-41 / CU-41 — Validar el catálogo permitido

**Prioridad:** `P2` · **Familia / Requisito:** `RF-06 / RF-47` · **Área:** `Categoría e IA`

![Historia de usuario HU-41 - Validar el catálogo permitido](sprint-1/historias-de-usuario/HU-41.png)

![Diagrama de caso de uso CU-41 - Validar el catálogo permitido](sprint-1/casos-de-uso/imagenes/CU-41.png)

### RF-48 · HU-42 / CU-42 — Reflejar el resultado de atención

**Prioridad:** `P2` · **Familia / Requisito:** `RF-03 / RF-48` · **Área:** `Seguimiento`

![Historia de usuario HU-42 - Reflejar el resultado de atención](sprint-1/historias-de-usuario/HU-42.png)

![Diagrama de caso de uso CU-42 - Reflejar el resultado de atención](sprint-1/casos-de-uso/imagenes/CU-42.png)

---

## Estado actualizado de implementación y verificación (v1.1 · Sprints 1–4)

- **Base de datos PostgreSQL 18 ([docs/sprint-2/](sprint-2/README.md), [database/](../database/README.md)):** 5 tablas (`usuarios`, `sesiones`, `tickets`, `eventos_ticket`, `configuracion_ia`), migraciones idempotentes `001`–`003`, 12 índices (0 llaves foráneas sin índice), trigger `trg_tickets_actualizado_en`, función `fn_ticket_numero()` y 3 vistas operativas.
- **Frontend React 19 + Vite + GSAP ([docs/sprint-3/](sprint-3/README.md)):** portada principal con banner hero, imágenes editoriales con desplazamiento parallax, barra de navegación superior por módulos, acceso con pestañas **Iniciar sesión / Crear cuenta** (`POST /api/auth/register`) y validaciones estrictas en tiempo real (`auth.validation.js`), tema claro/oscuro, diseño responsive (`390×844`) y configuración de **Penpot MCP** (`@penpot/mcp@2.15.4`).
- **Pruebas y calidad ([docs/sprint-4/](sprint-4/README.md)):** **62/62 pruebas automatizadas aprobadas** (`52` API/PostgreSQL + `10` validaciones), colección Postman/Newman (23 solicitudes / 40 aserciones) y 12 capturas reales sin errores de consola ni desbordamiento.
- **Uso de Inteligencia Artificial:** documentado íntegramente en [DOCUMENTACION_IA.md](../DOCUMENTACION_IA.md).
