# Matriz de pruebas funcionales, de integración y errores corregidos · Sprint 4

Evidencia estructurada conforme al entregable **7. Pruebas funcionales y de integración** (`entregables_proyecto_desarrollo_software.md`) y la línea base **v0.4** (`HU-01..HU-42`, `RF-01..RF-48`, `RNF-01..RNF-12`).

---

## 1. Plan de pruebas y alcance

- **Pruebas unitarias de validación (`tests/validation.test.js`):** 10 casos ejecutados con `node --test` cubriendo validaciones estrictas de nombre, correo, contraseña, confirmación y formularios de ticket.
- **Pruebas de API REST e integración PostgreSQL (`tests/backend.test.js`):** 52 casos ejecutados contra esquema aislado en **PostgreSQL 18.6** (registro público con prevención de escalada de rol, duplicados `409`, rate limiting, autenticación, sesiones, permisos, CRUD, concurrencia `FOR UPDATE`, IA local/Gemini simulado, cifrado `AES-256-GCM`, constraints `CHECK`, trigger `trg_tickets_actualizado_en`, vistas e índices).
- **Colección Postman / Newman (`postman/help-desk.postman_collection.json`):** 23 solicitudes y 40 aserciones HTTP.
- **Verificación de interfaz responsive y E2E en navegador:** Microsoft Edge headless sobre el servidor unificado Express + React (`dist/`) conectado a PostgreSQL 18.6 en escritorio (`1440×900`) y móvil (`390×844`), tema claro y tema oscuro.

---

## 2. Matriz de casos de prueba

| ID | Módulo / Historia | Datos de entrada (ficticios) | Resultado esperado | Resultado obtenido / Evidencia | Estado |
| --- | --- | --- | --- | --- | --- |
| **CP-01** | Portada principal y navegación superior | Carga inicial `/` en `1440×900` y `390×844` | Muestra `<nav>` superior con módulos, banner hero con imagen y secciones con desplazamiento parallax, 0 desbordamiento horizontal | Verificado en Edge headless (`0` errores de consola, capturas en `docs/sprint-3/evidencias-interfaz/`) | **Aprobado** |
| **CP-02** | Login · validación de vacíos y espacios (`HU-14`) | Correo `"   "` y contraseña `"   "` | Rechaza envío, señala ambos campos con `role="alert"` y mantiene el foco en correo | Verificado en `tests/validation.test.js` y en navegador | **Aprobado** |
| **CP-03** | Login · formato, rango y composición (`HU-02`) | Correo `"malo"`, contraseña `"abc123"` (sin mayúscula ni símbolo) | Muestra checklist de reglas incumplidas y bloquea envío antes de llamar a la API | Verificado en `tests/validation.test.js` (8/8) y captura en navegador | **Aprobado** |
| **CP-04** | Login exitoso y cookie `httpOnly` (`HU-02`, `HU-16`) | `solicitante@helpdesk.test` / `DemoPass123!` | `200 OK`, cookie `hd_session` (`HttpOnly`, `SameSite=Lax`), carga módulos de Solicitante | Verificado en `tests/backend.test.js` y recorrido E2E | **Aprobado** |
| **CP-05** | Rate limiting ante fuerza bruta (`HU-18`) | 5+ intentos fallidos en 5 minutos | Responde `429 Too Many Requests` y no crea sesión | Verificado en `tests/backend.test.js` | **Aprobado** |
| **CP-06** | Crear solicitud válida (`HU-01`, `CA-01`) | Asunto y descripción válidos (recortando espacios) | `201 Created`, número único `HD-XXXX`, estado `abierto` y evento `creacion` en la misma transacción | Verificado en `tests/backend.test.js`, Postman y navegador | **Aprobado** |
| **CP-07** | Crear solicitud con campo vacío (`HU-07`, `HU-08`, `CA-02`) | Asunto con texto, descripción vacía | Marca solo descripción, conserva el texto de asunto y no persiste ticket | Verificado en `tests/validation.test.js`, `tests/backend.test.js` y navegador | **Aprobado** |
| **CP-08** | Permiso por rol al crear (`HU-13`, `CA-03`) | Cuenta `agente@helpdesk.test` intenta `POST /api/tickets` | `403 Forbidden`, no inserta registro | Verificado en `tests/backend.test.js` y Postman | **Aprobado** |
| **CP-09** | Aislamiento entre solicitantes (`HU-23`) | Solicitante A consulta ticket de Solicitante B | `403 Forbidden`, omite contenido e historial | Verificado en `tests/backend.test.js` | **Aprobado** |
| **CP-10** | Edición y cancelación lógica (`HU-04`, `HU-24`, `HU-26`) | Solicitante edita/cancela en `abierto` y reintenta en `en_atencion` | Permite en `abierto` con evento de historial; devuelve `409 Conflict` cuando ya está `en_atencion` | Verificado en `tests/backend.test.js` y Postman | **Aprobado** |
| **CP-11** | Toma concurrente de ticket (`HU-05`, `HU-31`, `RNF-02`) | Dos agentes envían `POST /api/tickets/:id/tomar` simultáneamente | Bloqueo `FOR UPDATE`: exactamente un agente recibe `200` y el otro `409 Conflict` | Verificado en `tests/backend.test.js` | **Aprobado** |
| **CP-12** | Sugerencia IA local y confirmación manual (`HU-06`, `HU-36..HU-41`) | Agente asignado pide sugerencia en `en_atencion`; casos claro, ambiguo y sin señales | Devuelve sugerencia u abstención (`null`) sin alterar BD hasta confirmación manual | Verificado en `tests/backend.test.js` y Postman | **Aprobado** |
| **CP-13** | Cifrado y privacidad de Gemini (`RNF-04`, `RNF-07`) | Guardar clave con/sin `AI_CONFIG_SECRET` y consultar asistente | Rechaza sin secreto (`400`); cifra con `AES-256-GCM`; enmascara clave; limita contexto externo | Verificado en `tests/backend.test.js` | **Aprobado** |
| **CP-14** | Integridad PostgreSQL, trigger, vistas e índices (`Sprint 2`) | Migración doble, inserción inválida `CHECK`, `fn_ticket_numero(10000)`, auditoría FK | Migración idempotente, código `23514` en datos inválidos, `HD-10000`, 3 vistas activas, **0 FK sin índice** | Verificado en PostgreSQL 18.6 (`tests/backend.test.js` y `database/03_queries_verificacion.sql`) | **Aprobado** |
| **CP-15** | Clasificación con API Key real de Gemini | `AI_PROVIDER=gemini` con clave autorizada externa | Clasificación en vivo con fallback manual verificado | Cobertura completa con proveedor simulado; prueba con clave real depende de cuenta autorizada externa | **Pendiente** *(externo)* |
| **CP-16** | Despliegue en servidor HTTPS externo | URL pública HTTPS con PostgreSQL administrado | `/api/health` responde `200`, cookie `Secure` y flujo completo en línea | Verificado localmente en `http://127.0.0.1:3000`; publicación en hosting externo depende de infraestructura autorizada | **Pendiente** *(externo)* |
| **CP-17** | Registro público de cuenta (`POST /api/auth/register`) | `nombre` válido, `email` nuevo, `password` robusta + `confirmPassword` e intento malicioso `rol: 'agente'` | `201 Created`, ignora `rol: 'agente'` y fuerza `'solicitante'`, emite cookie `httpOnly` y permite crear tickets | Verificado en `tests/backend.test.js` y E2E en Edge (`Laura Gómez Pérez` → `Nueva solicitud`) | **Aprobado** |
| **CP-18** | Registro · validaciones, duplicados y rate limit | Nombre con números, correo duplicado y >10 intentos | `400` con mapa de 4 campos, `409 Conflict` en correo duplicado y `429` tras 10 intentos | Verificado en `tests/backend.test.js`, `tests/validation.test.js` y captura `09-registro-cuenta-validaciones.png` | **Aprobado** |

---

## 3. Registro de errores encontrados y correcciones aplicadas

| Fecha | Error detectado | Causa raíz | Corrección aplicada | Evidencia de cierre |
| --- | --- | --- | --- | --- |
| 2026-11-30 | El lienzo inicial de Google Stitch mostraba avisos de éxito y error simultáneamente antes de enviar | Prompt inicial de pantalla única no separaba el estado inicial de las variantes `CA-01`/`CA-02` | Se ejecutó prompt de ajuste en Stitch dejando limpias las 2 vistas iniciales y conservando 6 variantes separadas | Documentado en `docs/sprint-1.md` |
| 2026-11-30 | Al crear `HD-0008` por teclado, el foco regresaba al documento en lugar de la confirmación | El contenedor del comprobante no tenía `tabIndex={-1}` ni `ref.focus()` tras el registro | Se agregó gestión explícita de foco por campo y sobre el comprobante en `CreateTicketForm.jsx` | Recorrido de teclado `HD-0009` en `docs/sprint-4.md` |
| 2026-11-30 | En `Mis solicitudes`, un fallo `503` se confundía con lista vacía | El estado de error de consulta compartía el mismo render vacío que `tickets: []` | Se separó estado de error con botón **Reintentar consulta** y protección contra respuestas tardías (`CU-19`) | PR #8 (`ca0d759`) |
| 2026-11-30 | En `AgenteView`, el aviso de confirmación desaparecía inmediatamente al tomar/resolver | `handleOpenDetail` limpiaba `actionMessage` justo después de ejecutar la acción | Se separó `refreshDetail` para actualizar historial conservando `role="status"` | Commit `fd03dab` |
| 2026-12-01 | Diez enlaces internos en documentos Word del Sprint 1 apuntaban a rutas anteriores | Reorganización de documentación hacia `docs/` | Se repararon los hipervínculos y se validó con script de enlaces (`0` rotos) | PR #9 (`7ae263b`) |
| 2026-12-06 | `fn_ticket_numero(10000)` en PostgreSQL devolvía `'HD-1000'` por comportamiento de `lpad(..., 4, '0')` | `lpad` de PostgreSQL trunca cadenas mayores a la longitud fija indicada | Se reemplazó por `lpad(p_ticket_id::TEXT, GREATEST(4, char_length(p_ticket_id::TEXT)), '0')` en migración `003` y `01_schema_completo.sql` | Prueba automatizada `fn_ticket_numero(10000) === 'HD-10000'` en `tests/backend.test.js` |
