# Especificación de API REST · Sprint 2

Documento de sincronización y contrato de integración entre el backend en Node.js, las colecciones de prueba (Postman/curl) y el cliente en React (Sprint 3).

---

## 1. Convenciones generales y seguridad

### Configuración del host y servidor
- Por defecto, el servidor se vincula al host local seguro `127.0.0.1` en el puerto `PORT` (por defecto `3000`), respetando la variable de entorno `HOST`.

### Formato de intercambio
- Todas las peticiones con cuerpo envían `Content-Type: application/json`.
- Todas las respuestas se emiten en formato JSON estructurado con codificación UTF-8.

### Autenticación y sesiones
- Basada en **cookies `httpOnly`** con nombre `hd_session` (`SameSite=Lax`, `Secure` activado en producción, `path=/`).
- No utiliza JWT. El servidor genera un token aleatorio criptográfico de 32 bytes y almacena exclusivamente su hash SHA-256 en la tabla `sesiones` de PostgreSQL.
- Tiempo de expiración configurable (por defecto 24 horas) con limpieza automática de sesiones vencidas.
- Al cerrar sesión (`POST /api/auth/logout`), la cookie se limpia de manera explícita sin incluir atributos de expiración positiva (`maxAge`).

### Control de origen (CORS y protección de mutaciones)
- Todas las respuestas emiten la cabecera `Vary: Origin` para evitar envenenamiento de caché HTTP en clientes y proxies intermedios.
- Fuera de producción, se aceptan exclusivamente el origen configurado en `ALLOWED_ORIGIN` y los orígenes locales de desarrollo: `http://localhost:3000`, `http://127.0.0.1:3000`, `http://localhost:5173` y `http://127.0.0.1:5173`.
- En producción, se acepta única y estrictamente `ALLOWED_ORIGIN`.
- Mutaciones enviadas por navegador (`POST`, `PATCH`, `DELETE`, `PUT`) desde orígenes no autorizados son rechazadas con `403 Forbidden`.
- Los clientes API locales y herramientas de prueba (Postman, scripts de Node, curl) que omiten la cabecera `Origin` son aceptados sin restricción.

### Control de tasa (Rate Limiting)
- El endpoint `POST /api/auth/login` cuenta con un limitador en memoria que bloquea temporalmente tras 5 intentos fallidos consecutivos dentro de una ventana de 5 minutos, respondiendo con código HTTP `429 Too Many Requests`.
- El endpoint `POST /api/auth/register` limita a 10 intentos por dirección IP dentro de una ventana de 15 minutos (`429 Too Many Requests`) para prevenir creación abusiva de cuentas.

---

## 2. Dominios, roles y estados

### Roles permitidos
| Clave | Descripción |
|---|---|
| `solicitante` | Usuario final que reporta incidentes propios, consulta su historial, edita o cancela solicitudes mientras estén en estado `abierto`. No puede crear tickets a nombre de otros ni tomar o resolver tickets. |
| `agente` | Miembro del equipo de soporte. Visualiza la cola global de solicitudes, toma tickets en estado `abierto`, solicita sugerencia de categoría por IA y, una vez asignado, actualiza la categoría y resuelve el ticket. **No puede crear tickets**. |

### Estados del ticket
| Clave | Descripción |
|---|---|
| `abierto` | Solicitud recién registrada por el solicitante, pendiente de asignación en la cola. |
| `en_atencion` | Ticket tomado por un agente de soporte. Solo el agente asignado puede gestionarlo. |
| `resuelto` | Solicitud atendida y concluida por el agente asignado. |
| `cancelado` | Solicitud cancelada lógicamente por el solicitante mientras estaba abierta. No se elimina físicamente de la base de datos. |

### Categorías de soporte
| Clave | Descripción |
|---|---|
| `hardware` | Dispositivos físicos (pantallas, teclados, impresoras, cargadores, fuentes). |
| `software` | Sistemas operativos, programas ofimáticos, aplicativos corporativos o errores de ejecución. |
| `red` | Conectividad wifi, cable ethernet, enlaces de datos, VPN, acceso a internet. |
| `acceso` | Desbloqueo de cuentas, restablecimiento de contraseñas, asignación de permisos. |
| `otro` | Solicitudes que no clasifican en ninguna de las anteriores. |

---

## 3. Formato estándar de respuestas y errores

### Respuestas exitosas
Siguen un contrato predecible según la operación:
- Autenticación: `{ "usuario": { "id", "nombre", "email", "rol" } }`
- Listados de tickets: `{ "tickets": [ ... ] }`
- Detalle de ticket: `{ "ticket": { ... }, "eventos": [ ... ] }`
- Mutaciones de ticket (crear, editar, tomar, resolver, categoría): `{ "ticket": { ... } }`
- Sugerencia de IA: `{ "categoria": string | null, "origen": string, "detalle"?: string }`
- Mensajes informativos (logout): `{ "mensaje": string }`

### Respuestas de error
Estructura uniforme en todas las respuestas de error:
```json
{
  "mensaje": "Descripción legible del error",
  "campos": {
    "nombre_campo": "Mensaje específico de validación para este campo"
  }
}
```
*(El objeto `campos` solo se incluye en errores de validación HTTP 400).*

> **Seguridad en errores 5xx:** Para proteger la infraestructura contra fugas de información interna, ante cualquier fallo del servidor (código `>= 500`), el backend responde con el mensaje genérico `"Ocurrió un error interno en el servidor"` sin filtrar trazas técnicas (`err.message`), URLs internas ni credenciales.

### Códigos de estado HTTP utilizados
- `200 OK`: Operación consultada o actualizada exitosamente.
- `201 Created`: Recurso creado exitosamente (nuevo ticket).
- `400 Bad Request`: Parámetros incompletos, tipo de dato inválido o validaciones de longitud fallidas.
- `401 Unauthorized`: No hay sesión activa o las credenciales de acceso son inválidas.
- `403 Forbidden`: El usuario autenticado no tiene permisos para la acción solicitada.
- `404 Not Found`: Ticket o recurso no encontrado.
- `409 Conflict`: Conflicto de estado (ej. ticket ya tomado por otro agente, edición de un ticket que ya no está abierto, o solicitud de sugerencia en ticket no asignado/no en atención).
- `429 Too Many Requests`: Exceso de intentos fallidos de inicio de sesión.
- `500 Internal Server Error`: Error interno protegido del servidor.

---

## 4. Catálogo de Endpoints

### 4.1 Salud del sistema

#### `GET /api/health`
Comprueba la operatividad del servidor Express y la conexión a PostgreSQL.
- **Acceso:** Público.
- **Respuesta 200 OK:**
  ```json
  {
    "status": "ok",
    "timestamp": "2026-11-30T21:15:00.000Z"
  }
  ```

---

### 4.2 Autenticación y Sesión

#### `POST /api/auth/register`
Registra una nueva cuenta pública con perfil **Solicitante** (ignora cualquier `rol` enviado por el cliente para prevenir escalada de privilegios), guarda la contraseña con hash `scrypt` y crea una sesión activa con cookie `hd_session` en la misma transacción PostgreSQL.
- **Acceso:** Público (sujeto a rate limiting de registro: 10 intentos / 15 min por IP).
- **Cuerpo de la petición:**
  ```json
  {
    "nombre": "Laura Gómez Pérez",
    "email": "laura.gomez@helpdesk.test",
    "password": "ClaveSegura1!",
    "confirmPassword": "ClaveSegura1!"
  }
  ```
- **Validaciones:**
  - `nombre`: obligatorio, 3–120 caracteres tras `trim`, solo letras/espacios simples/`.`/`-`/`'`, sin números ni espacios dobles.
  - `email`: obligatorio, 6–255 caracteres, sin espacios, caracteres válidos y formato `usuario@dominio.ext` (normalizado a minúsculas).
  - `password`: obligatoria, 8–128 caracteres, sin espacios, al menos 1 mayúscula, 1 minúscula, 1 número y 1 carácter especial.
  - `confirmPassword`: obligatoria e idéntica a `password`.
- **Respuesta 201 Created:**
  ```json
  {
    "usuario": {
      "id": 4,
      "nombre": "Laura Gómez Pérez",
      "email": "laura.gomez@helpdesk.test",
      "rol": "solicitante"
    },
    "mensaje": "Cuenta creada correctamente"
  }
  ```
- **Cabecera devuelta:** `Set-Cookie: hd_session=<token>; Path=/; HttpOnly; SameSite=Lax`
- **Errores posibles:**
  - `400 Bad Request`: mapa detallado `campos` (`nombre`, `email`, `password`, `confirmPassword`).
  - `409 Conflict`: correo ya registrado (`campos.email`).
  - `429 Too Many Requests`: límite de registros por IP excedido.

#### `POST /api/auth/login`
Inicia sesión mediante correo y contraseña. Establece la cookie de sesión `hd_session`.
- **Acceso:** Público (sujeto a rate limiting).
- **Cuerpo de la petición:**
  ```json
  {
    "email": "solicitante@helpdesk.test",
    "password": "DemoPass123!"
  }
  ```
- **Respuesta 200 OK:**
  ```json
  {
    "usuario": {
      "id": 1,
      "nombre": "Carlos Solicitante (Demo)",
      "email": "solicitante@helpdesk.test",
      "rol": "solicitante"
    }
  }
  ```
- **Cabecera devuelta:** `Set-Cookie: hd_session=<token>; Path=/; HttpOnly; SameSite=Lax`
- **Errores posibles:**
  - `400 Bad Request`: Campos vacíos o faltantes.
  - `401 Unauthorized`: `{"mensaje": "Credenciales incorrectas"}`.
  - `429 Too Many Requests`: Demasiados intentos fallidos.

#### `GET /api/auth/me`
Recupera los datos del usuario correspondiente a la sesión activa en la cookie.
- **Acceso:** Requiere sesión activa.
- **Respuesta 200 OK:**
  ```json
  {
    "usuario": {
      "id": 1,
      "nombre": "Carlos Solicitante (Demo)",
      "email": "solicitante@helpdesk.test",
      "rol": "solicitante"
    }
  }
  ```
- **Errores posibles:** `401 Unauthorized`.

#### `POST /api/auth/logout`
Invalida la sesión en la base de datos PostgreSQL y elimina la cookie en el cliente.
- **Acceso:** Público / autenticado.
- **Respuesta 200 OK:**
  ```json
  {
    "mensaje": "Sesión cerrada correctamente"
  }
  ```

---

### 4.3 Gestión de Tickets

#### `GET /api/tickets`
Consulta la lista de tickets según el rol del usuario autenticado.
- **Acceso:** Requiere autenticación (`solicitante` o `agente`).
- **Parámetros de consulta (Query Params):**
  - `estado` (optativo): `abierto` | `en_atencion` | `resuelto` | `cancelado`.
- **Reglas de negocio:**
  - `solicitante`: Solo retorna las solicitudes creadas por su propia cuenta.
  - `agente`: Retorna la cola completa de solicitudes del sistema.
- **Respuesta 200 OK:**
  ```json
  {
    "tickets": [
      {
        "id": 1,
        "numero": "HD-0001",
        "solicitante_id": 1,
        "solicitante_nombre": "Carlos Solicitante (Demo)",
        "solicitante_email": "solicitante@helpdesk.test",
        "agente_id": null,
        "asunto": "Fallo con impresora de oficina",
        "descripcion": "La impresora no enciende ni responde al cable de corriente.",
        "estado": "abierto",
        "categoria": null,
        "creado_en": "2026-11-30T21:15:00.000Z",
        "actualizado_en": "2026-11-30T21:15:00.000Z"
      }
    ]
  }
  ```

#### `POST /api/tickets`
Crea una nueva solicitud de soporte con estado inicial `abierto`.
- **Acceso:** Exclusivo para rol `solicitante`. (El rol `agente` recibe `403 Forbidden`).
- **Cuerpo de la petición:**
  ```json
  {
    "asunto": "Fallo de conexión en sala de juntas",
    "descripcion": "El cable de red de la mesa principal no asigna dirección IP ni da salida a internet."
  }
  ```
- **Validaciones:**
  - `asunto`: Obligatorio, entre 1 y 120 caracteres tras eliminar espacios iniciales y finales.
  - `descripcion`: Obligatoria, entre 1 y 2000 caracteres tras eliminar espacios iniciales y finales.
- **Respuesta 201 Created:**
  ```json
  {
    "ticket": {
      "id": 2,
      "numero": "HD-0002",
      "solicitante_id": 1,
      "solicitante_nombre": "Carlos Solicitante (Demo)",
      "solicitante_email": "solicitante@helpdesk.test",
      "agente_id": null,
      "asunto": "Fallo de conexión en sala de juntas",
      "descripcion": "El cable de red de la mesa principal no asigna dirección IP ni da salida a internet.",
      "estado": "abierto",
      "categoria": null,
      "creado_en": "2026-11-30T21:16:00.000Z",
      "actualizado_en": "2026-11-30T21:16:00.000Z"
    }
  }
  ```
- **Errores posibles:**
  - `400 Bad Request`: `campos.asunto` o `campos.descripcion` inválidos.
  - `403 Forbidden`: Intento de creación por parte de un agente.

#### `GET /api/tickets/:id`
Consulta el detalle del ticket y la trazabilidad de todos sus eventos.
- **Acceso:** Solicitante titular o cualquier agente de soporte.
- **Respuesta 200 OK:**
  ```json
  {
    "ticket": {
      "id": 1,
      "numero": "HD-0001",
      "solicitante_id": 1,
      "solicitante_nombre": "Carlos Solicitante (Demo)",
      "solicitante_email": "solicitante@helpdesk.test",
      "agente_id": 2,
      "agente_nombre": "Ana Agente (Demo)",
      "agente_email": "agente@helpdesk.test",
      "asunto": "Fallo con impresora de oficina",
      "descripcion": "La impresora no enciende.",
      "estado": "en_atencion",
      "categoria": "hardware",
      "creado_en": "2026-11-30T21:15:00.000Z",
      "actualizado_en": "2026-11-30T21:18:00.000Z"
    },
    "eventos": [
      {
        "id": 1,
        "ticket_id": 1,
        "actor_id": 1,
        "actor_nombre": "Carlos Solicitante (Demo)",
        "actor_rol": "solicitante",
        "accion": "creacion",
        "detalle": "Ticket registrado por el solicitante",
        "creado_en": "2026-11-30T21:15:00.000Z"
      },
      {
        "id": 2,
        "ticket_id": 1,
        "actor_id": 2,
        "actor_nombre": "Ana Agente (Demo)",
        "actor_rol": "agente",
        "accion": "asignacion",
        "detalle": "Ticket tomado para atención por el agente Ana Agente (Demo)",
        "creado_en": "2026-11-30T21:17:00.000Z"
      }
    ]
  }
  ```
- **Errores posibles:**
  - `400 Bad Request`: Identificador no numérico.
  - `403 Forbidden`: Solicitante intentando ver una solicitud ajena.
  - `404 Not Found`: Ticket inexistente.

#### `PATCH /api/tickets/:id`
Modifica el asunto y/o la descripción de una solicitud propia mientras permanezca en estado `abierto`.
- **Acceso:** Exclusivo para el `solicitante` titular del ticket.
- **Cuerpo de la petición:**
  ```json
  {
    "asunto": "Fallo con impresora de oficina - Actualizado",
    "descripcion": "Se probó con otro cable de corriente y continúa sin encender."
  }
  ```
- **Respuesta 200 OK:** `{ "ticket": { ... } }`
- **Errores posibles:**
  - `400 Bad Request`: Validaciones de longitud o cuerpo vacío.
  - `403 Forbidden`: Ticket no perteneciente al solicitante en sesión.
  - `409 Conflict`: El ticket ya fue tomado por un agente o ya no está `abierto`.

#### `DELETE /api/tickets/:id`
Cancelación lógica de una solicitud propia en estado `abierto`.
- **Acceso:** Exclusivo para el `solicitante` titular del ticket.
- **Comportamiento:** Pasa el estado a `cancelado`, registra el evento `cancelacion` en la misma transacción y conserva el historial físico en la base de datos.
- **Respuesta 200 OK:** `{ "ticket": { ..., "estado": "cancelado" } }`
- **Errores posibles:**
  - `403 Forbidden`: Ticket ajeno.
  - `409 Conflict`: El ticket ya no está en estado `abierto`.

---

### 4.4 Flujo de Atención por el Agente

#### `POST /api/tickets/:id/tomar`
Asigna el ticket al agente en sesión y cambia su estado de `abierto` a `en_atencion`.
- **Acceso:** Exclusivo para rol `agente`.
- **Concurrencia segura:** Utiliza bloqueo en transacción (`SELECT ... FOR UPDATE` y actualización condicional atómica) para garantizar que si dos agentes intentan tomar el ticket al mismo tiempo, solo uno lo toma y el otro recibe `409 Conflict`.
- **Respuesta 200 OK:** `{ "ticket": { ..., "estado": "en_atencion", "agente_id": 2 } }`
- **Errores posibles:**
  - `404 Not Found`: Ticket no existe.
  - `409 Conflict`: El ticket ya fue tomado o no está en estado `abierto`.

#### `PATCH /api/tickets/:id/categoria`
Confirma o actualiza la categoría del ticket.
- **Acceso:** Exclusivo para el `agente` que tiene actualmente asignado el ticket.
- **Condición:** El ticket debe estar en estado `en_atencion`.
- **Cuerpo de la petición:**
  ```json
  {
    "categoria": "hardware"
  }
  ```
- **Categorías válidas:** `"hardware"`, `"software"`, `"red"`, `"acceso"`, `"otro"`.
- **Respuesta 200 OK:** `{ "ticket": { ..., "categoria": "hardware" } }`
- **Errores posibles:**
  - `400 Bad Request`: Categoría desconocida.
  - `403 Forbidden`: Agente no asignado a este ticket.
  - `409 Conflict`: El ticket no está en estado `en_atencion`.

#### `POST /api/tickets/:id/resolver`
Marca el ticket como `resuelto`.
- **Acceso:** Exclusivo para el `agente` asignado al ticket.
- **Condición:** El ticket debe encontrarse en estado `en_atencion`.
- **Respuesta 200 OK:** `{ "ticket": { ..., "estado": "resuelto" } }`
- **Errores posibles:**
  - `403 Forbidden`: Agente no asignado.
  - `409 Conflict`: El ticket no está en estado `en_atencion`.

---

### 4.5 Sugerencia de Categoría con IA (HU-06)

#### `POST /api/tickets/:id/sugerencia`
Solicita a la IA del servidor una recomendación de categoría a partir del asunto y la descripción de la solicitud.
- **Acceso:** Exclusivo para el `agente` **asignado** al ticket.
- **Condición indispensable:** El ticket debe encontrarse estrictamente en estado `en_atencion`.
- **Principio de no persistencia:** Este endpoint **no modifica ni guarda nada** en la base de datos. Solo retorna la propuesta para que el agente en la interfaz React decida confirmarla o seleccionar manualmente otra.
- **Proveedores soportados (`AI_PROVIDER`):**
  - `local`: Heurística determinista en servidor con límites de palabra (`\b`). Si no hay señales concluyentes o existen señales contradictorias de múltiples categorías, devuelve `null` de forma segura.
  - `gemini`: Consulta a la API de Google Gemini mediante el encabezado `x-goog-api-key`, dominio fijo y tiempo de espera de 5 segundos. Si el modelo responde abstención (`"ninguna"`), retorna `null`. Los errores se encuentran sanitizados para no exponer detalles de transporte.
- **Respuesta 200 OK (Sugerencia unívoca):**
  ```json
  {
    "categoria": "red",
    "origen": "local",
    "detalle": "Sugerencia generada mediante heurística local de desarrollo"
  }
  ```
- **Respuesta 200 OK (Abstención o falta de señales - Fallback seguro):**
  ```json
  {
    "categoria": null,
    "origen": "local",
    "detalle": "No se detectó una categoría concluyente. Selección manual disponible."
  }
  ```
- **Errores posibles:**
  - `403 Forbidden`: Si el ticket está asignado a otro agente.
  - `409 Conflict`: Si el ticket no está en estado `en_atencion` (ej. si aún está `abierto`).

### 4.6 Configuración de IA y Asistente de Tickets

#### `GET /api/ai/config`
Consulta el estado público de la configuración de IA sin exponer la API Key en texto plano.
- **Acceso:** Requiere sesión activa (`solicitante` o `agente`).
- **Respuesta 200 OK:** `{ "config": { "provider": "local" | "gemini", "model": string, "hasApiKey": boolean, "canStoreApiKey": boolean, "storedKeyUnavailable": boolean, "apiKeyMasked": string | null, "keySource": "database" | "env" | "none", "updatedAt": string | null } }`

#### `PUT /api/ai/config`
Guarda el proveedor, modelo y/o API Key de Gemini desde la interfaz gráfica (cifrada en PostgreSQL con AES-256-GCM en la tabla `configuracion_ia`).
- **Acceso:** Exclusivo para rol `agente` (`403 Forbidden` para `solicitante`).
- **Almacenamiento:** Requiere `AI_CONFIG_SECRET` con 32 bytes aleatorios en formato hexadecimal. Sin un secreto válido, guardar una clave devuelve `400`. `storedKeyUnavailable` indica que la clave antigua requiere el secreto apropiado o volver a ingresarse.
- **Respuesta 200 OK:** `{ "config": { ... }, "mensaje": "Configuración de IA actualizada correctamente" }`

#### `DELETE /api/ai/config/key`
Elimina la API Key almacenada en base de datos y revierte a heurística local si no hay clave en `.env`.
- **Acceso:** Exclusivo para rol `agente`.

#### `POST /api/ai/config/models` y `POST /api/ai/config/test`
- `POST /api/ai/config/models`: Consulta a Google Gemini los modelos compatibles con `generateContent` (filtrados por defecto a nivel gratuito: Flash, Flash-Lite y Gemma).
- `POST /api/ai/config/test`: Verifica conectividad y permisos reales de la clave y modelo seleccionados con mensajes de diagnóstico sanitizados.
- **Acceso:** Exclusivo para rol `agente`.

#### `POST /api/ai/assistant`
Atiende consultas en el panel lateral **Asistente de Tickets**. El modo local puede usar el resumen de cola y el contexto del ticket dentro de la aplicación.
- **Acceso:** Requiere sesión activa (`solicitante` o `agente`).
- **Cuerpo:** `{ "message": string (1-600), "useGemini"?: boolean, "includeTicketContext"?: boolean, "context"?: { "activeView", "queueSummary", "ticket" } }`
- **Gemini:** Requiere `useGemini: true` y un proveedor disponible. Envía el mensaje y el rol de la sesión. Si `includeTicketContext` es `true`, añade únicamente estado y categoría validados. Los demás campos del ticket y el resumen de cola permanecen dentro de la aplicación.
- **Respuesta 200 OK:** `{ "reply": string, "origin": "gemini" | "local", "model"?: string, "fallbackNote"?: string, "suggestions"?: string[] }`

---

## 5. Datos iniciales para pruebas locales

Al ejecutar `npm run db:seed` (bloqueado estrictamente en producción), se aprovisionan las siguientes cuentas demostrativas:

| Correo | Rol | Contraseña de demostración |
|---|---|---|
| `solicitante@helpdesk.test` | `solicitante` | `DemoPass123!` |
| `agente@helpdesk.test` | `agente` | `DemoPass123!` |
| `agente2@helpdesk.test` | `agente` | `DemoPass123!` |
