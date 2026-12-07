# Sprint 4 · Pruebas, despliegue y sustentación

## Criterios de cierre

- Ejecutar pruebas automatizadas de API, integración con PostgreSQL y el recorrido de interfaz ejecutable en el navegador. Registrar resultados y entorno.
- Revisar el formulario con teclado y un tamaño móvil. Registrar una validación de usabilidad con una persona del proceso cuando se realice.
- Construir el frontend, verificar la configuración de despliegue, iniciar la aplicación con una base PostgreSQL y comprobar la salud y el ingreso. Registrar la URL del entorno realmente verificado.
- Revisar las variables locales y conservar los secretos fuera de Git. Configurar HTTPS y cuentas provisionadas para un entorno externo.
- Vincular la evidencia y la bitácora al PR de la entrega que llega a `QA`.
- Usar el [guion de sustentación](#guion-de-sustentación-y-cambio-en-vivo) y demostrar el cambio en vivo. El PR `QA → main` se abre al cumplirse el plazo y los criterios de los cuatro sprints.

## Evidencia de verificación y despliegue local

| Comprobación | Evidencia obtenida el 30 de noviembre de 2026 |
| --- | --- |
| Construcción del MVP y pruebas automatizadas | `npm run build` completó el cliente. `npm test` pasó 35 pruebas de API e integración con PostgreSQL. |
| Postman y navegación | Newman pasó 40 aserciones en 23 solicitudes. En el navegador se verificó el ticket `HD-0005` desde la validación del formulario hasta su resolución y se revisó la vista a 390 px. [Recorrido](sprint-3.md#6-recorrido-verificado-en-el-navegador) |
| Teclado · RNF-03, HU-07, HU-08 y HU-11 | En `127.0.0.1:3100`, `Tab` y `Enter` permitieron iniciar sesión como solicitante y registrar una solicitud ficticia. En la primera prueba el foco volvía a la página al registrar `HD-0008`. Tras la corrección se repitió el recorrido. Con ambos campos vacíos el foco pasó a Asunto. Al omitir solo la descripción, se conservó el asunto y el foco pasó a Descripción. La confirmación de `HD-0009` recibió el foco y mostró el estado Abierto. `Tab` llegó a Ver seguimiento y Crear otra solicitud devolvió el foco a Asunto. La compilación y las 35 pruebas automatizadas volvieron a pasar. |
| HU-19 / CU-19 / RF-25 · Mis solicitudes | Se probó el frontend compilado en el navegador con respuestas controladas de una API local de QA. Un `503` mostró el aviso y el botón Reintentar consulta. Al activar el botón con `Enter`, la consulta conservó el filtro y una respuesta válida con `tickets: []` mostró el estado vacío. Un `200` sin el arreglo mostró el aviso de error. Al cambiar de En atención a Resuelto, se conservó la lista de Resuelto tras recibir el error tardío de En atención. La compilación y las 35 pruebas contra PostgreSQL pasaron. |
| Arranque en modo producción | En una instancia local temporal, `/` y el ingreso respondieron `200`, PostgreSQL reportó salud `ok` y la cookie tuvo las marcas `Secure`, `HttpOnly` y `SameSite=Lax`. |
| Despliegue y sustentación | [Guía de instalación y despliegue](#guía-de-instalación-y-despliegue) y [guion para la demostración y el cambio en vivo](#guion-de-sustentación-y-cambio-en-vivo). |
| Corrección en `AgenteView` y recorrido ampliado | Al tomar (`HU-05`), confirmar categoría (`HU-06`) o resolver (`HU-05`), `handleOpenDetail` borraba `actionMessage` inmediatamente antes de mostrarse. Se separó `refreshDetail` en `AgenteView.jsx` para conservar el aviso `role="status"` / `role="alert"` y actualizar el historial sin reiniciar el modal (conservado en la refactorización modular por dominios en `client/src/domains/tickets/`). Revalidado con `npm run build`, `npm test` (35/35 en PostgreSQL en la entrega inicial; ampliado a 42/42 tras añadir configuración gráfica de Gemini y asistente chatbot), Newman (23 solicitudes / 40 aserciones) y recorrido en Microsoft Edge headless sobre `http://127.0.0.1:3000`. |
| Rediseño UI, tema oscuro, Gemini en UI y chatbot asistente | Se incorporó navegación lateral izquierda, barra flotante translúcida estilo Apple, animaciones de scroll con GSAP (`ScrollTrigger`), guía visual de flujo en 4 pasos (`TicketWorkflowGuide` y `TicketStepProgress`), tema oscuro completo (`data-theme="dark"`), módulo seguro para configurar API Key de Gemini y consultar modelos gratuitos desde la interfaz (`002_ai_config.sql`, `/api/ai/config*`), y panel derecho tipo chatbot (`Asistente de Tickets`, `POST /api/ai/assistant`). Verificado el 30 de noviembre de 2026 con `npm run db:migrate`, `npm run build` (`2220` módulos en `dist/`), `npm test` (`42/42` pruebas aprobadas contra PostgreSQL) y Microsoft Edge headless en `1440×900` y `390×844` en tema claro y oscuro (`0` errores de consola/página y `0` desbordamiento horizontal). |
| Refinamiento del recorrido · HU-01, HU-03, HU-05, HU-11, HU-19, HU-33 y RNF-03 | En navegador con Computer Use, React compilado, Express y PostgreSQL en un esquema aislado, el solicitante registró `HD-0001`, el agente lo tomó, asignó la categoría Red y lo resolvió. El solicitante volvió a abrirlo desde Resuelto y vio los cuatro eventos del historial. Se verificaron validación con foco por campo, foco en el comprobante, recuperación desde un filtro vacío y retorno al botón del ticket con Escape. Con `HD-0002` se comprobó el foco al tomar y resolver, el retorno a Asunto desde Crear otra solicitud y el botón Cerrar visible al desplazar el historial. Se revisaron `1280 × 720` y `390 × 844`, en tema claro y oscuro, sin desbordamiento horizontal ni errores de consola registrados. `npm run build` y 44 de 44 pruebas de API y PostgreSQL completaron correctamente. |
| Estilos y confirmaciones · HU-01, HU-04, HU-05, HU-06, HU-11, HU-33 y RNF-03 | Computer Use con usuarios ficticios y PostgreSQL aislado. En escritorio y tema claro, el envío vacío enfocó Asunto sin mostrar confirmación. El registro mostró el número y enfocó el comprobante. Una edición inválida señaló el campo y, después de corregirlo, el aviso de guardado recibió el foco. La cancelación mostró su aviso. A `390 × 844` en tema oscuro se verificaron toma, categoría, resolución y guardado de la configuración local de IA. Los avisos de éxito conservaron la animación de entrada, el diálogo móvil no presentó desbordamiento horizontal y la consola no registró errores o advertencias. Compilación correcta y 44 de 44 pruebas de API y PostgreSQL aprobadas. |
| Consolidación PostgreSQL, MER en PNG y trazabilidad de releases (`v0.3.0` → `v0.4.0`) | Verificado el 6 de diciembre de 2026 contra PostgreSQL 18.6 aislado. Se publicó el release `v0.3.0` sobre la línea base previa en `QA` (`d3018ee`) y se configuraron los topics del repositorio en GitHub. Se añadió la migración `003_database_hardening_and_views.sql`, scripts autocontenidos en `database/` (`01_schema_completo.sql`, `02_seed_demo.sql`, `03_queries_verificacion.sql`), [diccionario de datos](sprint-2/base-de-datos/modelo-datos-postgresql.md) y diagramas MER en PNG en `docs/sprint-2/base-de-datos/MER-help-desk-postgresql.png` y `docs/sprint-1/diagramas-generales/09-Entidad-relacion.png`. Verificado con ejecución doble (idempotencia), 0 llaves foráneas sin índice, **48 de 48 pruebas** aprobadas (`npm test`) y `npm run build` (`2221` módulos). |
| Rediseño frontend (portada + parallax + nav superior + login validado), carpetas Sprints 1–4, Penpot MCP y `DOCUMENTACION_IA.md` (`v1.0.0`) | Verificado el 6 de diciembre de 2026 en Microsoft Edge headless (`1440×900` y `390×844`, tema claro y oscuro) sobre Express 5 + React 19 + PostgreSQL 18.6: **0 errores de consola**, **0 desbordamiento horizontal**, **56/56 pruebas** aprobadas (`48` backend/BD + `8` validaciones unitarias), `npm run build` (`2224` módulos), 11 capturas reales en [`docs/sprint-3/evidencias-interfaz/`](sprint-3/evidencias-interfaz/README.md) y [`docs/sprint-4/evidencias/`](sprint-4/evidencias/README.md), servidor oficial `@penpot/mcp@2.15.4` verificado en `localhost:4401/mcp` y `localhost:4400/manifest.json`, y [DOCUMENTACION_IA.md](../DOCUMENTACION_IA.md) completo. |
| Registro público de cuenta (`POST /api/auth/register`) y pestaña **Crear cuenta** (`v1.2.0`) | Verificado el 7 de diciembre de 2026 contra PostgreSQL 18.6 y Microsoft Edge headless (`1440×940`): validaciones simétricas en cliente y servidor para `nombre` (3–120, sin números ni espacios dobles), `email` (6–255, sin espacios, formato estricto y unicidad `409 Conflict`), `password` (8–128, `Aa1!`) y `confirmPassword`, rol forzado a `'solicitante'` en servidor (previene escalada de privilegios), rate limiting (`10/15 min`), **62 de 62 pruebas aprobadas** (`52` API/BD + `10` validación), `npm run build` exitoso y captura verificada en [`09-registro-cuenta-validaciones.png`](sprint-3/evidencias-interfaz/09-registro-cuenta-validaciones.png). |

El despliegue comprobado es local (`http://127.0.0.1:3000/` con la configuración de ejemplo de `.env`, o un puerto alterno declarando `ALLOWED_ORIGIN`).

La revisión de privacidad de IA (RNF-04 y RNF-07) comprobó con proveedor simulado que Gemini recibe solo el mensaje y el rol, con estado y categoría opcionales para un envío. La suite de PostgreSQL pasó 44 pruebas, incluidas la exigencia de un secreto dedicado al guardar claves y la exclusión de los datos privados del contexto externo. El cambio también corrige los diez hipervínculos que apuntaban a rutas anteriores en los Word del Sprint 1.

---

## Pendientes que requieren intervención externa

Estos puntos no pueden cerrarse únicamente con el repositorio local porque dependen de personas del proceso, credenciales externas o infraestructura autorizada:

### 1. Validación de campo con una persona del proceso

Preguntas preparadas para la sesión (ficha v0.4 · `RF-01`, `HU-01`, `HU-03`, `HU-06`):

1. **Canal actual:** ¿Por qué canales reciben hoy las solicitudes de soporte (correo, WhatsApp, llamadas, formulario, presencial) y cuál sería el punto de entrada único esperado para el piloto?
2. **Roles y permisos reales:** ¿La operación se ajusta a los dos roles del MVP (**Solicitante** y **Agente de soporte**), o existe un rol coordinador/supervisor que deba reasignar o consultar reportes globales?
3. **Campos mínimos y obligatorios:** Para registrar un incidente inicial, ¿bastan **Asunto** (1–120) y **Descripción** (1–2.000), o hace falta algún dato operativo indispensable desde el ingreso (sede, área, equipo, urgencia)?
4. **Categorías y tratamiento de datos:** ¿El catálogo (`hardware`, `software`, `red`, `acceso`, `otro`) cubre las solicitudes reales y qué autorización se requiere antes de enviar texto real a un proveedor externo de IA?

**Registro de la sesión (completar al realizarla):**
- Fecha y hora: _Pendiente_
- Persona participante / rol en el proceso: _Pendiente_
- Acuerdos y ajustes propuestos a ficha v0.4 / SRS / backlog: _Pendiente_

### 2. Despliegue externo autorizado (HTTPS)

Pendiente de contar con el servidor o servicio autorizado para publicar la aplicación:
- Configurar en el entorno `NODE_ENV=production`, `DATABASE_URL` (PostgreSQL dedicado), `ALLOWED_ORIGIN` con la URL pública exacta en `https://...`, `HOST` y `PORT` si aplica proxy inverso, y cuentas provisionadas fuera de Git (`ALLOW_DEV_SEED` deshabilitado).
- Verificar en el entorno publicado: respuesta `200` en `https://<host>/api/health`, atributos de cookie `Secure`, `HttpOnly` y `SameSite=Lax`, y recorrido completo de **Solicitante** (`HU-01`, `HU-03`, `HU-04`, `HU-42`) y **Agente** (`HU-05`, `HU-06`).

### 3. Prueba con proveedor Gemini real (`HU-06` / `RNF-04`)

- **Estado:** Pendiente por falta de un proyecto y una `GEMINI_API_KEY` autorizada en el entorno local.
- **Cobertura actual:** La heurística local (`AI_PROVIDER=local`) y la integración simulada de `gemini` (encabezado `x-goog-api-key`, dominio fijo, abstención `"ninguna"` y sanitización de errores de red) pasan en `tests/backend.test.js`. Al contar con clave autorizada, ejecutar con `AI_PROVIDER=gemini` sobre datos ficticios y confirmar que la selección manual sigue disponible ante fallo.

### 4. Prototipo interactivo en Google Stitch (`HU-01`)

- **Estado:** Bloqueado sin sesión autenticada de Google con acceso al proyecto `10975412499487700399` (el enlace directo devolvió HTTP 502 en la revisión previa y sin sesión solo muestra la carcasa de acceso; no hay exportación ZIP en el equipo). La verificación funcional equivalente de `CA-01`, `CA-02` y `CA-03` ya cuenta con evidencia interactiva en React + PostgreSQL.

El PR final `QA → main` sigue reservado para el cierre acordado de los cuatro sprints.

---

## Guía de instalación y despliegue

### Preparación

El proyecto requiere Node.js 22.12 o posterior, npm y PostgreSQL. Crea una base vacía y una cuenta de base de datos con permisos sobre el esquema del Help Desk. El archivo `.env.example` incluye las variables de configuración del servidor. Configura `.env` de forma local o usa el gestor de secretos del servidor.

```sh
npm ci
npm run db:migrate
npm run build
npm start
```

La API y la interfaz comparten origen. Comprueba `/api/health` en el mismo host que sirve la interfaz. En un entorno externo configura `NODE_ENV=production`, `DATABASE_URL` y `ALLOWED_ORIGIN` con la URL pública exacta en HTTPS. Solo si el proxy debe comunicarse con el proceso desde otra interfaz, configura `HOST` para escuchar en la interfaz correspondiente. Usa `PORT` para el puerto interno.

### Demostración local

Para cargar los usuarios ficticios, habilita `ALLOW_DEV_SEED=true` en desarrollo, configura una contraseña de demostración en `DEMO_PASSWORD` y ejecuta `npm run db:seed`. El sembrado debe hacerse en una base dedicada al proyecto. Las cuentas de prueba y los ejemplos de HU-01 están documentados en la [API](api.md).

### Sugerencia de categoría

Con `AI_PROVIDER=local` la demostración usa reglas locales con datos ficticios. Para probar el proveedor real en un entorno autorizado, configura `AI_PROVIDER=gemini`, `GEMINI_MODEL` y `GEMINI_API_KEY` del lado del servidor. Los tickets del ejercicio deben contener texto ficticio. Comprueba además que puedes elegir una categoría sin sugerencia.

### Configuración segura de Gemini

Para guardar una clave desde la interfaz, provisiona `AI_CONFIG_SECRET` como 32 bytes aleatorios en hexadecimal en el gestor de secretos o en `.env` local. Conserva este secreto al reiniciar o actualizar el servicio. Si una clave guardada queda ilegible tras cambiar de secreto, vuelve a ingresarla con el nuevo secreto. La clave de Gemini definida directamente en `GEMINI_API_KEY` puede seguir usándose desde el entorno.

En el asistente de tickets, cada consulta externa envía el mensaje y el rol. La casilla opcional incorpora el estado y la categoría solo para ese envío. La acción de resumir la cola se procesa con el asistente local. La sugerencia de categoría del agente sigue el flujo separado de HU-06.

---

## Guion de sustentación y cambio en vivo

### Pasos de la presentación

1. **Planteamiento del problema:** Explicar el problema que se quiere validar y mostrar en el SRS cómo se delimitó el MVP.
2. **Rol Solicitante:** Entrar como Solicitante, enviar datos ficticios, mostrar el número de ticket y demostrar el mensaje por campo cuando falta información.
3. **Seguimiento e historial:** Consultar el estado y el historial. Explicar qué comprueba la API al solicitar un ticket de otra cuenta.
4. **Rol Agente e IA:** Entrar como Agente, tomar el ticket, pedir una categoría, elegir la categoría y resolverlo. Mostrar el historial y explicar el caso en que el proveedor de IA falla.
5. **Calidad y Git:** Mostrar la prueba de API y el PR que lleva su evidencia a `QA`. Explicar para qué sirven las ramas y qué evidencia exige el PR final a `main`.

### Cambio en vivo

Cambiar un mensaje de validación de HU-01 en React o el asunto de un caso ficticio de prueba de Postman. Explicar dónde vive la validación de servidor, ejecutar el caso positivo y el negativo y comparar el resultado con CA-02. Cada integrante debe indicar qué commit, prueba o entregable preparó en realidad.

#### Guía rápida verificada para la demostración

1. **Mensaje en cliente (React):** `client/src/domains/tickets/ticket.validation.js` y `client/src/domains/tickets/CreateTicketForm.jsx` (validación para `asunto` y `descripcion`). Tras modificarlo, ejecutar `npm run build` y probar en la pestaña **Nueva solicitud** dejando `Descripción` vacía o con espacios (CA-02 debe conservar el texto de `Asunto`).
2. **Validación en servidor (Express):** `server/domains/tickets/ticket.validators.js` y `server/domains/tickets/ticket.routes.js` en `POST /api/tickets` (recorta espacios con `.trim()`, exige 1–120 en `asunto` y 1–2000 en `descripcion`, y devuelve HTTP `400` con mapa `campos`).
3. **Caso positivo y negativo en API (Postman / Newman):** en `postman/help-desk.postman_collection.json`, comparar `CA-02 · Rechaza asunto en blanco` (`400`) con `CA-01 · Crea solicitud con un número único` (`201`, número `HD-xxxx` y estado `abierto`).
4. **Comprobación de respaldo:** ejecutar `npm test` (62 pruebas: 52 de API/PostgreSQL en esquema aislado + 10 de validaciones) y verificar que `GET /api/health` responde `200`.
