# Documentación del Uso de Inteligencia Artificial · Help Desk con IA (Equipo 5)

**Aprendiz:** Camilo Andrés Tamayo Durán  
**Proyecto:** Help Desk con IA · Equipo 5 (Node.js, Express 5, React 19, PostgreSQL 18)  
**Metodología:** 4 Sprints semanales · Línea base funcional `v1.2` / Release `v1.2.0`  
**Repositorio:** `https://github.com/copito111/help-desk-equipo-5.git`

---

## 1. Propósito y política de uso responsable de IA

Durante los cuatro sprints del proyecto se utilizaron herramientas de Inteligencia Artificial como apoyo para el análisis de requisitos, diseño visual, generación inicial de código, diseño de casos de prueba y revisión técnica. **La IA no reemplaza la comprensión, validación ni decisión técnica del aprendiz:** cada resultado fue revisado, contrastado contra la ficha de contexto ([docs/contexto.md](docs/contexto.md)), probado con suites automatizadas en PostgreSQL y ajustado o descartado cuando presentó errores.

**Reglas de privacidad y seguridad aplicadas (`RNF-07`):**
- Todos los prompts y pruebas emplearon **exclusivamente datos ficticios** (`solicitante@helpdesk.test`, `agente@helpdesk.test`, `agente2@helpdesk.test`, textos sintéticos de soporte).
- **Ningún prompt incluyó claves reales, contraseñas productivas, tokens, `DATABASE_URL` reales ni datos personales.**
- Los secretos locales (`.env`, `AI_CONFIG_SECRET`, `GEMINI_API_KEY`) se mantuvieron fuera de Git (`.gitignore`) y fuera de los registros de IA.

---

## 2. Herramientas de IA utilizadas y rol por fase

| Herramienta de IA | Fase / Sprint | Actividad principal apoyada | Artefactos resultantes |
| --- | --- | --- | --- |
| **ChatGPT / Codex** | Sprint 1–4 | Estructuración inicial del problema, borrador de SRS, Backlog de 42 historias/casos, refinamiento de accesibilidad por teclado y auditoría de enlaces. | `docs/srs.md`, `docs/backlog.md`, `docs/sprint-1/`, PRs #1, #6–#11 |
| **Google AI Studio (Gemini)** | Sprint 1 y 2 | Revisión de ambigüedades en `HU-01` (modo `REVISIÓN`) y diseño de los 5 casos sintéticos de clasificación de categorías (modo `EXPERIMENTO DE IA` para `HU-06`). | [Evidencia AI Studio (Sprint 1)](docs/sprint-1.md#google-ai-studio), [Experimento HU-06 (Sprint 2)](docs/sprint-2.md#experimento-de-clasificación-con-ia-hu-06) |
| **Google Stitch** | Sprint 1 | Exploración visual inicial del flujo prioritario `HU-01` en escritorio y móvil (`CA-01`, `CA-02`, `CA-03`). | [Evidencia Stitch (Sprint 1)](docs/sprint-1.md#google-stitch) |
| **Antigravity IDE (Gemini + subagentes especializados)** | Sprint 1–4 | Implementación y modularización del backend REST por dominios, consolidación de PostgreSQL (`001–003` + `database/`), generación de MER en PNG, rediseño profesional del frontend con portada/parallax/login validado, revisión técnica (`code-reviewer`, `database-reviewer`) y pruebas automatizadas. | `server/`, `client/`, `database/`, `tests/`, `docs/sprint-2/`, `docs/sprint-3/`, `docs/sprint-4/` |
| **Penpot MCP (`@penpot/mcp`)** | Sprint 3 | Integración local del servidor MCP oficial de Penpot (`http://localhost:4401/mcp` + plugin en `http://localhost:4400/manifest.json`) para documentar y sincronizar el sistema de diseño del frontend con lienzos vectoriales de Penpot. | [Guía y especificación Penpot MCP](docs/sprint-3/diseno-ui/penpot-mcp-diseno.md) |

---

## 3. Bitácora cronológica de uso de IA

> Todos los prompts mostrados corresponden a versiones reales sanitizadas (sin credenciales ni datos personales).

| Fecha | Sprint | Herramienta | Prompt resumido (sanitizado) | Propósito | Resultado (Aceptado / Modificado / Descartado) |
| --- | --- | --- | --- | --- | --- |
| 2026-11-30 | Sprint 1 | Codex | *"Generar base del proyecto Help Desk Equipo 5 con problema, RF-01, HU-01, criterios CA-01..CA-03, ficha de contexto v0.1 y flujo de ramas develop/QA/main."* | Establecer línea base y trazabilidad inicial. | **Aceptado con ajustes:** se adoptó la estructura y luego se amplió a 42 historias (`v0.4`). |
| 2026-11-30 | Sprint 1 | Antigravity IDE | *"Lee AGENTS.md, docs/contexto.md y docs/sprint-1.md. Trabajemos solo HU-01: revisa problema, rol y CA-01..CA-03; devuelve hasta 3 observaciones verificables."* | Detectar vacíos en criterios de aceptación antes de diseñar. | **Aceptado:** precisó la validación de espacios en blanco y el aviso de permiso denegado (`CA-03`). |
| 2026-11-30 | Sprint 1 | Google AI Studio | *"Modo REVISIÓN. Revisa HU-01 y CA-01..CA-03 con ficha v0.1. Enfócate en quién ejecuta la acción, qué resultado debe observarse y qué falta decidir."* | Auditoría independiente de requisitos de `HU-01`. | **Aceptado:** originó decisiones sobre acceso sin sesión (`HU-12`) y consulta posterior (`HU-03`). |
| 2026-11-30 | Sprint 1 | Google Stitch | *"Diseña prototipo web responsive en español para HU-01 (escritorio y móvil) con variantes CA-01, CA-02 y CA-03 usando datos ficticios."* | Prototipo visual inicial del flujo prioritario. | **Modificado y parcialmente descartado:** el primer lienzo mostró error y éxito simultáneos antes del envío (se corrigió con un 2.º prompt). La vista interactiva pública devolvió HTTP 502; se reemplazó la prueba interactiva por React + PostgreSQL real. |
| 2026-11-30 | Sprint 2 | Google AI Studio | *"Modo EXPERIMENTO DE IA (HU-06, ficha v0.2). Propón 5 casos sintéticos (hardware, red, acceso, ambiguo e insuficiente) y comportamiento ante fallo del proveedor."* | Definir casos de prueba y abstención segura para clasificación IA. | **Modificado:** el primer intento falló por permisos con búsqueda externa activa; al desactivarla generó los 5 casos (`IA-01..IA-05`), adaptados al contrato `categoria: null`. |
| 2026-11-30 | Sprint 2 | Antigravity IDE | *"Implementar PostgreSQL, sesiones httpOnly, CRUD de tickets con transacción atómica, sugerencia de categoría y pruebas automatizadas para HU-01..HU-06."* | Construir el backend REST verificable. | **Modificado:** en una segunda revisión se exigió que solo el agente asignado pida sugerencia (`403`), validación estricta de `Origin` y bloqueo de `seed` en producción. |
| 2026-11-30 | Sprint 3 | Antigravity IDE | *"Reorganizar server/ y client/src/ por dominios de negocio (auth, tickets, ai, health), integrar React + Vite, tema oscuro, chatbot y configuración cifrada de Gemini."* | Modularizar el código y completar la experiencia web. | **Modificado:** se detectó que `handleOpenDetail` borraba `actionMessage` en `AgenteView`; se separó `refreshDetail` y se revalidó con 42 pruebas. |
| 2026-12-01 | Sprint 4 | Codex | *"Refinar recorrido por teclado (Tab/Enter/Escape), confirmaciones en escritorio y móvil (390×844) y reforzar privacidad del asistente Gemini (RNF-04/RNF-07)."* | Cerrar accesibilidad, privacidad y estabilidad UI. | **Aceptado y verificado:** 44/44 pruebas en PostgreSQL, navegación por teclado y corrección de 10 enlaces en Word. |
| 2026-12-06 | Sprint 2 / 4 | Antigravity IDE + `database-reviewer` + `code-reviewer` | *"Consolidar base de datos PostgreSQL (constraints, índices FK, trigger, vistas, scripts standalone), generar MER en PNG en docs/sprint y crear releases v0.3.0 y v0.4.0."* | Completar entregable formal de PostgreSQL y trazabilidad en GitHub. | **Modificado y aprobado:** `code-reviewer` detectó que `lpad(id, 4, '0')` truncaba IDs ≥ 10000 (`HD-1000`); se corrigió con `GREATEST(4, char_length(...))` y pasó 48/48 pruebas en PostgreSQL 18.6. |
| 2026-12-06 | Sprint 3 / 4 | Antigravity IDE + `image-generator` + Penpot MCP | *"Rediseñar frontend con portada principal, barra nav superior con módulos, banner hero con imágenes parallax GSAP, login con validaciones completas (rango, formato, espacios, composición), organizar docs por carpetas sprint-1..4, instalar Penpot MCP y redactar DOCUMENTACION_IA.md."* | Elevar calidad visual/funcional del frontend y cubrir el 100% de la rúbrica de entrega. | **Modificado y verificado:** la inspección visual de capturas detectó que el `401` inicial de `/api/auth/me` redirigía fuera de la portada hacia el login; se corrigió en `App.jsx` y se verificó con **56/56 pruebas** y 11 capturas reales (`0` errores de consola, `0` desbordamiento en `390×844`). |
| 2026-12-07 | Sprint 1 / 4 | Antigravity IDE + Python (`python-docx`, `Pillow`) | *"Actualizar el SRS y los documentos Word/Markdown incorporando todas las imágenes de los 42 diagramas de casos de uso (`CU-01..CU-42`), las 42 historias de usuario (`HU-01..HU-42`), el MER PostgreSQL actualizado y las capturas del nuevo frontend."* | Completar trazabilidad visual 1 a 1 en todos los documentos oficiales (`v1.1.0`). | **Aceptado y verificado:** generadas 42 fichas PNG en `docs/sprint-1/historias-de-usuario/`, extraídos 42 PNG en `docs/sprint-1/casos-de-uso/imagenes/`, actualizados `01-SRS.docx` (88 imágenes), `02-Backlog-y-casos-de-uso.docx` (85 imágenes), `03-Diseno-y-evidencias.docx` (10 imágenes), `docs/srs.md` y `docs/backlog.md` con **0 enlaces rotos**. |
| 2026-12-07 | Sprint 2 / 3 / 4 | Antigravity IDE + revisión de seguridad | *"Implementar registro público de cuenta (`POST /api/auth/register`) y pestaña Crear cuenta en el Login con validaciones estrictas de nombre, correo, contraseña y confirmación, prevención de escalada de privilegios y actualización de pruebas y documentación."* | Permitir a nuevos usuarios crear su perfil Solicitante de forma segura (`v1.2.0`). | **Aceptado y verificado:** rol forzado `'solicitante'` en servidor, `409 Conflict` en duplicados, rate limiting `10/15 min`, **62/62 pruebas aprobadas** en PostgreSQL 18.6, captura E2E `09-registro-cuenta-validaciones.png` y contrato `docs/api.md` + Word actualizados. |

---

## 4. Ejemplos de código, diseños y pruebas apoyados por IA (verificados y explicados)

### 4.1 Bloqueo atómico anti-doble asignación en PostgreSQL (`HU-05` / `HU-31` / `RNF-02`)
Archivo: [`server/domains/tickets/ticket.service.js`](server/domains/tickets/ticket.service.js)

```js
const updated = await withTransaction(async (client) => {
  const current = await findTicketForUpdate(client, id); // SELECT * FROM tickets WHERE id = $1 FOR UPDATE
  if (!current) throw new NotFoundError('Ticket no encontrado');
  if (current.estado !== 'abierto') {
    throw new ConflictError('El ticket ya ha sido tomado o no está en estado abierto');
  }

  const row = await assignTicketToAgent(client, id, usuario.id);
  if (!row) throw new ConflictError('El ticket ya ha sido tomado por otro agente');

  await insertTicketEvent(client, {
    ticketId: id,
    actorId: usuario.id,
    accion: 'asignacion',
    detalle: `Ticket tomado para atención por el agente ${usuario.nombre}`,
  });

  return row;
});
```

**Explicación del aprendiz:**
- `withTransaction` envuelve las operaciones en `BEGIN ... COMMIT` (con `ROLLBACK` automático ante fallo), garantizando que nunca se cambie el estado del ticket sin registrar su evento de auditoría.
- `SELECT ... FOR UPDATE` bloquea la fila del ticket en PostgreSQL mientras la primera transacción termina; así, si dos agentes pulsan **Tomar ticket** en el mismo milisegundo, el segundo espera el bloqueo, encuentra `estado = 'en_atencion'` y recibe `409 Conflict`.
- **Validación ejecutada:** prueba real concurrente con `Promise.all` en [`tests/backend.test.js`](tests/backend.test.js) comprobando respuestas `[200, 409]`.

### 4.2 Validación integral de credenciales en el Login (`HU-02` / `HU-14`)
Archivo: [`client/src/domains/auth/auth.validation.js`](client/src/domains/auth/auth.validation.js)

- `validateLoginEmail(rawEmail)` comprueba: obligatoriedad (no vacío ni solo espacios), ausencia de caracteres de control, ausencia de espacios internos/extremos (`/\s/`), rango `6–255` caracteres, caracteres permitidos (`a-zA-Z0-9._%+-@`), sin puntos consecutivos (`..`) y estructura `usuario@dominio.ext`.
- `validateLoginPassword(rawPassword)` comprueba: obligatoriedad, ausencia de espacios y caracteres de control, rango `8–128` caracteres, al menos una mayúscula (`A-Z`), una minúscula (`a-z`), un número (`0-9`) y un símbolo especial (`!@#$...`), devolviendo además la lista de reglas para retroalimentación accesible en vivo.
- **Validación ejecutada:** 8 pruebas unitarias en [`tests/validation.test.js`](tests/validation.test.js) y verificación visual en [`docs/sprint-3/evidencias-interfaz/03-login-validaciones-en-vivo.png`](docs/sprint-3/evidencias-interfaz/03-login-validaciones-en-vivo.png).

### 4.3 Integridad física y optimización en PostgreSQL (`Sprint 2`)
Archivo: [`server/shared/db/migrations/003_database_hardening_and_views.sql`](server/shared/db/migrations/003_database_hardening_and_views.sql)

- Restricciones `CHECK` a nivel de motor (`chk_tickets_estado_agente_consistente`, `chk_eventos_ticket_accion_valida`, rangos sin espacios en blanco) impiden datos corruptos incluso ante escrituras directas fuera de la API.
- 12 índices cubren el **100% de las llaves foráneas** más un índice parcial `WHERE estado = 'abierto'` para la cola activa.
- Trigger `trg_tickets_actualizado_en` actualiza `actualizado_en = NOW()` en cada `UPDATE` y las vistas `vw_tickets_detalle`, `vw_resumen_cola` y `vw_historial_tickets` facilitan auditoría y sustentación.
- **Validación ejecutada:** doble ejecución idempotente en PostgreSQL 18.6, consulta de auditoría `database/03_queries_verificacion.sql` (**0 FK sin índice**) y 4 pruebas automatizadas dedicadas en `tests/backend.test.js`.

### 4.4 Diseños y prototipos apoyados por IA
- **MER en PNG:** [`docs/sprint-2/base-de-datos/MER-help-desk-postgresql.png`](docs/sprint-2/base-de-datos/MER-help-desk-postgresql.png) y [`docs/sprint-1/diagramas-generales/09-Entidad-relacion.png`](docs/sprint-1/diagramas-generales/09-Entidad-relacion.png).
- **Portada, navegación superior, imágenes con parallax GSAP y tema oscuro:** ver galería completa en [`docs/sprint-3/evidencias-interfaz/README.md`](docs/sprint-3/evidencias-interfaz/README.md).
- **Integración Penpot MCP:** ver configuración y especificación en [`docs/sprint-3/diseno-ui/penpot-mcp-diseno.md`](docs/sprint-3/diseno-ui/penpot-mcp-diseno.md).

---

## 5. Errores y limitaciones detectados en respuestas de la IA (y cómo se corrigieron)

| # | Error / Limitación de la IA | Cómo se detectó | Acción del aprendiz (corrección o descarte) |
| --- | --- | --- | --- |
| 1 | **Google Stitch mezcló estados en el lienzo inicial** (mostró error y confirmación de éxito al mismo tiempo antes de enviar). | Revisión visual directa del prototipo generado. | Se redactó un prompt correctivo específico para limpiar las dos pantallas iniciales y aislar las 6 variantes `CA-01..CA-03`. |
| 2 | **Vista interactiva externa de Stitch devolvió HTTP 502** y bloqueó exportación sin sesión autenticada. | Prueba real abriendo la URL del proyecto en navegador. | Se descartó usar Stitch como evidencia interactiva y se validó el flujo real sobre React + Express + PostgreSQL. |
| 3 | **Google AI Studio falló en el primer experimento de `HU-06`** por conflicto de permisos con búsqueda externa. | Ejecución directa del prompt en Playground. | Se desactivó la búsqueda externa, se volvió a ejecutar con datos sintéticos y se adaptaron los casos al contrato `categoria: null`. |
| 4 | **`AgenteView.jsx` ocultaba el aviso de éxito al tomar/resolver tickets** porque `handleOpenDetail` limpiaba `actionMessage`. | Prueba funcional interactiva de extremo a extremo. | Se refactorizó `refreshDetail` para conservar el aviso `role="status"` al refrescar el historial. |
| 5 | **`lpad(p_ticket_id::TEXT, 4, '0')` en PostgreSQL truncaba IDs ≥ 10000** (`10000` pasaba a `'HD-1000'`, rompiendo unicidad y divergiendo del JS `padStart`). | Revisión técnica automatizada (`code-reviewer`) sobre la migración `003`. | Se corrigió a `lpad(p_ticket_id::TEXT, GREATEST(4, char_length(p_ticket_id::TEXT)), '0')` y se añadió aserción unitaria para `10000 -> 'HD-10000'`. |
| 6 | **Redirección involuntaria desde la portada al login al cargar sin sesión** porque el handler de `401` actuaba también durante la comprobación inicial `/api/auth/me`. | Inspección visual de capturas reales en Edge headless (`01-portada-hero-escritorio.png`). | Se condicionó `setPublicScreen('login')` en `App.jsx` para ejecutarse solo cuando existía una sesión previa activa (`prev !== null`), y se re-verificó con nueva captura. |
| 7 | **Cuota de generación de imágenes agotada (HTTP 429)** al solicitar 4 ilustraciones en paralelo. | Respuesta explícita de cuota del generador al completar 2 de 4 imágenes. | Se conservaron `hero-banner.jpg` y `module-ai.jpg` generadas y se diseñaron `module-tickets.png` y `module-security.png` mediante composición vectorial HTML/SVG en alta resolución (`2x`) coherente con la misma paleta. |

---

## 6. Reflexión sobre beneficios y limitaciones de la IA en el proyecto

- **Beneficios observados:** Aceleró notablemente la estructuración de documentación técnica (42 historias/casos trazados), permitió iterar rápidamente sobre arquitectura modular por dominios, ayudó a detectar casos borde (concurrencia `FOR UPDATE`, sanitización de errores `5xx`, cifrado `AES-256-GCM`, truncamiento de `lpad`) y facilitó construir una suite de 56 pruebas automatizadas con verificación E2E en navegador real.
- **Limitaciones observadas:** Las herramientas de IA cometen errores sutiles de integración cuando no se prueban contra el entorno real (como el `401` inicial ocultando la portada, el comportamiento específico de `lpad` en PostgreSQL o estados visuales mezclados en prototipos), pueden sufrir límites de cuota o indisponibilidad externa (HTTP 502 en Stitch) y **nunca sustituyen el criterio de ingeniería, las pruebas ejecutables ni la validación con personas del proceso**.

---

## 7. Matriz de cumplimiento contra `entregables_proyecto_desarrollo_software.md`

| Entregable oficial | Estado | Evidencia principal en el repositorio |
| --- | --- | --- |
| **5. Backend con API REST** | **Completo** | [`server/`](server/), [`database/README.md`](database/README.md), [`docs/api.md`](docs/api.md), [`docs/sprint-2/README.md`](docs/sprint-2/README.md), [`postman/help-desk.postman_collection.json`](postman/help-desk.postman_collection.json) |
| **6. Interfaz gráfica responsive** | **Completo** | [`client/`](client/), [`docs/sprint-3/README.md`](docs/sprint-3/README.md), [`docs/sprint-3/diseno-ui/sistema-diseno-y-validaciones.md`](docs/sprint-3/diseno-ui/sistema-diseno-y-validaciones.md), [`docs/sprint-3/evidencias-interfaz/README.md`](docs/sprint-3/evidencias-interfaz/README.md) |
| **7. Pruebas funcionales y de integración** | **Completo** | [`tests/backend.test.js`](tests/backend.test.js) (52), [`tests/validation.test.js`](tests/validation.test.js) (10), [`docs/sprint-4/pruebas/matriz-pruebas-y-resultados.md`](docs/sprint-4/pruebas/matriz-pruebas-y-resultados.md) |
| **8. Repositorio GitHub con historial** | **Completo** | Ramas `develop`, `QA` y `main`, historial de commits y PRs, releases `v0.3.0` → `v0.4.0` → `v1.0.0` → `v1.1.0` → `v1.2.0`, [`README.md`](README.md), sin secretos en Git |
| **9. Aplicación desplegada y funcional** | **Local verificado / Externo documentado** | Despliegue integrado verificado en `http://127.0.0.1:3000` + PostgreSQL 18.6; guía lista para HTTPS externo en [`docs/sprint-4/despliegue/guia-despliegue-y-evidencias.md`](docs/sprint-4/despliegue/guia-despliegue-y-evidencias.md) y capturas en [`docs/sprint-4/evidencias/README.md`](docs/sprint-4/evidencias/README.md) |
| **10. Documentación del uso de IA** | **Completo** | Este documento ([`DOCUMENTACION_IA.md`](DOCUMENTACION_IA.md)) + bitácoras por sprint en [`docs/sprint-1.md`](docs/sprint-1.md), [`docs/sprint-2.md`](docs/sprint-2.md), [`docs/sprint-3.md`](docs/sprint-3.md) y [`docs/sprint-4.md`](docs/sprint-4.md) |
