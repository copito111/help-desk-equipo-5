# Sprint 3 · Frontend e integración

Implementación del cliente web interactivo en **React** con **Vite**, integrado con la API REST en **Node.js (Express 5)** y la base de datos **PostgreSQL**.

---

## 1. Arquitectura y entregables de la interfaz

La interfaz se encuentra desacoplada en el directorio `client/` y se compila hacia `dist/`. En desarrollo, Vite reenvía las peticiones `/api` al backend en `127.0.0.1:3000`. En producción o despliegue unificado, Express sirve los archivos estáticos de `dist/`, compartiendo el mismo origen y preservando estrictamente el formato de errores JSON en `/api/*`.

```mermaid
flowchart LR
    Browser[Navegador (React)] -->|Mismo origen / Proxy Vite| Express[Express 5 / Node.js :3000]
    Express -->|Consultas y transacciones| Postgres[(PostgreSQL)]
    Express -->|Sugerencia heurística o Gemini| AI[Proveedor de IA]
```

### Componentes y módulos construidos por dominio
| Archivo | Responsabilidad |
|---|---|
| [client/index.html](../client/index.html) | Plantilla base HTML5 con viewport móvil, fuentes `Plus Jakarta Sans` y `JetBrains Mono`, y montaje en `#root`. |
| [client/src/index.css](../client/src/index.css) | Sistema de diseño con tokens para tema claro y tema oscuro (`data-theme="dark"`), barra flotante translúcida estilo Apple, sidebar lateral, panel chatbot, guía de flujo y adaptación responsive (desde 390px móvil hasta escritorio). |
| [client/src/shared/api/httpClient.js](../client/src/shared/api/httpClient.js) | Cliente HTTP con `fetch`, envío de cookies de sesión (`credentials: 'include'`), captura estandarizada de errores `{ mensaje, campos }` y reseteo automático de sesión ante respuestas `401`. |
| [client/src/shared/hooks/](../client/src/shared/hooks) | Hooks transversales: `useGsapScrollEffects.js` (animaciones de scroll con GSAP `ScrollTrigger`) y `useTheme.js` (tema claro/oscuro persistente). |
| [client/src/shared/ui/](../client/src/shared/ui) | Componentes transversales reutilizables: `WorkspaceShell.jsx`, `TicketWorkflowGuide.jsx` (`TicketWorkflowGuide` y `TicketStepProgress`), `Badge.jsx`, `TicketCard.jsx` y `TicketTimeline.jsx`. |
| [client/src/domains/auth/](../client/src/domains/auth) | Dominio de identidad (`auth.api.js` y `LoginView.jsx`): validación de acceso, alertas `role="alert"`, toggle de contraseña/tema y selectores de demostración rápida. |
| [client/src/domains/tickets/](../client/src/domains/tickets) | Dominio de tickets (`tickets.api.js`, `CreateTicketForm.jsx`, `SolicitanteView.jsx`, `SolicitanteTicketModal.jsx`, `AgenteView.jsx`, `AgenteTicketModal.jsx`): flujos completos HU-01, HU-03, HU-04 y HU-05 con métricas KPI y progreso visual. |
| [client/src/domains/ai/](../client/src/domains/ai) | Dominio de IA (`ai.api.js`, `CategorySuggestionPanel.jsx`, `AiSettingsView.jsx` y `TicketAssistantPanel.jsx`): sugerencia de categoría (HU-06), gestión gráfica de API Key/modelos de Gemini y chatbot asistente contextual. |
| [client/src/App.jsx](../client/src/App.jsx) | Orquestador principal de estado de sesión, tema, panel asistente, cierre de sesión y enrutamiento contextual según rol (`solicitante` o `agente`). |

---

## 2. Cobertura de historias de usuario en la UI

| Historia | Comportamiento implementado en React | Criterios de Aceptación comprobados |
|---|---|---|
| **HU-01** · Registro | Formulario de una columna con campos Asunto (1-120) y Descripción (1-2000). Validación en vivo de espacios vacíos o límites excedidos junto a cada campo. Conservación del texto válido ingresado (CA-02). Al enviar, banner de confirmación con el número real devuelto por la API (ej. `HD-0001`) y estado inicial `Abierto` (CA-01). Cuentas de agente no tienen acceso a este formulario (CA-03). |
| **HU-02** · Sesión | Inicio de sesión con cookies `httpOnly`, recuperación de sesión activa al recargar la página (`GET /api/auth/me`), alertas ante credenciales inválidas y cierre de sesión seguro que invalida el token en base de datos y limpia la cookie. Ante respuesta `401`, la aplicación expira la sesión de inmediato. |
| **HU-03** · Seguimiento | El solicitante visualiza exclusivamente sus propios requerimientos. El agente visualiza la cola completa de solicitudes del sistema. Selector de filtro por estado (`Todos`, `Abierto`, `En atención`, `Resuelto`, `Cancelado`). Al abrir una solicitud, se presenta su historial cronológico de eventos con actor, acción, detalle y fecha. |
| **HU-04** · Edición y cancelación | Mientras el ticket permanezca en estado `Abierto`, el solicitante titular puede editar su asunto y descripción, o cancelarlo lógicamente mediante diálogo de confirmación. Una vez el ticket es tomado por un agente y pasa a `En atención`, los botones de edición y cancelación se deshabilitan, mostrando un mensaje informativo. |
| **HU-05** · Atención | El agente consulta tickets abiertos en la cola y los toma para atención (`POST /api/tickets/:id/tomar`). Solo el agente que tiene asignado el ticket puede guardar su categoría técnica y marcarlo como `Resuelto` (`POST /api/tickets/:id/resolver`). Si otro agente consulta el ticket en atención, el sistema le indica quién lo está atendiendo y restringe las acciones. |
| **HU-06** · Sugerencia con IA | Desde el ticket en atención, el agente asignado puede pulsar `Sugerir categoría con IA`. La propuesta se muestra en un bloque visible con origen explícito (*Demostración local heurística* o *Modelo Google Gemini*). **La sugerencia no modifica el ticket** hasta que el agente confirma explícitamente la categoría en el selector manual y pulsa `Confirmar categoría`. Si la IA falla o se abstiene, el selector manual sigue 100% operativo. |

---

## 3. Accesibilidad y decisiones de diseño

- **Accesibilidad web:**
  - Todas las entradas cuentan con elementos `<label>` asociados mediante atributo `for`/`id`.
  - Los mensajes de error y confirmación utilizan atributos ARIA (`role="alert"`, `role="status"`, `aria-describedby`, `aria-invalid`).
  - Navegabilidad completa por teclado (`Tab`, `Enter`, `Espacio`) con indicador de foco `:focus-visible` de alto contraste (`outline: 2px solid #2563eb`).
  - Badges de estado con texto explícito y símbolos gráficos, evitando la dependencia exclusiva del color.
  - Bloqueo de botones y estados de carga visibles para prevenir dobles envíos.
- **Diseño responsive:**
  - Adaptabilidad fluida probada desde anchos de pantalla móvil estrechos (390 px) hasta monitores de escritorio mediante flexbox y contenedores centrados con padding responsivo.

---

## 4. Alcance real de las pruebas y verificaciones

### Distinción metodológica
- **Evidencia previa de Stitch (Sprint 1):** Correspondió a la exploración visual en lienzo y pantallas estáticas mockeadas.
- **Evidencia interactiva real (Sprint 3):** Corresponde a componentes React en JavaScript ejecutados contra los endpoints reales de Express 5 y PostgreSQL, con transacciones atómicas, hashing criptográfico y sesiones activas.

### Verificaciones ejecutadas en este sprint
1. **Compilación del cliente (`npm run build`):**
   - Ejecutado: `vite build`
   - Salida: 2220 módulos transformados exitosamente en `dist/` (HTML, bundles CSS y JS minificados, 0 errores sintácticos o de importación).
2. **Suite de pruebas automatizadas (`npm test`):**
   - Ejecutado: `node --env-file-if-exists=.env --test tests/**/*.test.js`
   - Resultado: **42 pruebas unitarias y de integración superadas (0 fallos)** en ~1.6 s.
   - Incluye comprobación del servicio estático de `dist/index.html` en Express, preservación de errores JSON 404 en rutas `/api/*`, configuración gráfica de Gemini (`/api/ai/config*`) y asistente de tickets (`/api/ai/assistant`).

---

## 5. Guía de ejecución local

Para ejecutar el sistema completo en el entorno local de desarrollo:

```bash
# 1. Asegurar base de datos y cuentas de prueba
npm run db:migrate
ALLOW_DEV_SEED=true npm run db:seed

# 2. Modo desarrollo (en terminales separadas):
npm run dev         # Backend Express en http://127.0.0.1:3000
npm run dev:client  # Frontend Vite en http://localhost:5173 (con proxy hacia el backend)

# 3. Modo producción integrada (mismo origen):
npm run build       # Compila la UI en dist/
npm start           # Inicia servidor unificado en http://127.0.0.1:3000
```

## 6. Recorrido verificado en el navegador

El 30 de noviembre de 2026 se sirvió el React compilado desde Express en `127.0.0.1:3100`, con PostgreSQL 18 y el proveedor de demostración. La compilación de Vite 8.4.0 transformó 21 módulos. Las 35 pruebas automatizadas pasaron.

| Recorrido | Resultado observado |
| --- | --- |
| HU-01, HU-07 y HU-08 | Al omitir la descripción aparece el mensaje junto al campo y se conserva el asunto. Al completar el formulario se crea `HD-0005` y se muestra Abierto. |
| HU-02, HU-05 y HU-29 | La cuenta solicitante cerró sesión. La cuenta agente abrió el mismo ticket desde la cola y lo tomó para atención. |
| HU-06, HU-33, HU-35, HU-37 y HU-39 | El origen local apareció con la sugerencia. El agente confirmó la categoría. La resolución se observó con los eventos de categoría y resolución en el historial. |
| RNF-03 | Con el navegador a 390 px, ambos campos conservaron etiquetas asociadas y el documento no tuvo desbordamiento horizontal. |

La prueba usó cuentas y tickets ficticios. Newman volvió a ejecutar la colección de Postman contra el servidor integrado con 23 solicitudes y 40 aserciones, sin fallos. [Evidencia de HU-01](sprint-1.md#verificación-del-flujo-en-la-aplicación-local)

---

## 7. Bitácora de IA · Sprint 3 y evolución modular

| Intervención / Prompt resumido | Historia / Alcance | Aporte incorporado | Revisión humana y evidencia |
| --- | --- | --- | --- |
| **Integración inicial React + Vite (`Sprint 3`)** · Implementar vistas de sesión, Solicitante y Agente conectadas a Express 5 por cookie `httpOnly`, con validación en vivo, foco accesible y diseño Stitch. | HU-01 a HU-06, RNF-03 | Cliente en `client/`, proxy `/api` en `vite.config.js`, envío desde `dist/` en mismo origen y flujo completo de creación, edición, cancelación, toma, sugerencia y resolución. | Verificado con `npm run build`, 35 pruebas en PostgreSQL, Newman (23 solicitudes / 40 aserciones) y prueba móvil a `390 px`. |
| **Refactorización a arquitectura por dominios** · Reorganizar `server/` y `client/src/` por dominios de negocio (`auth`, `tickets`, `ai`, `health`) y capa `shared/` desacoplando rutas HTTP, servicios y repositorios SQL. | Mantenibilidad (`RNF-11`, `RNF-12`) | Separación en `server/domains/*`, `server/shared/*`, `client/src/domains/*` y `client/src/shared/*`, eliminando duplicación en validadores y modales. | Revisión técnica con `code-reviewer` (`APPROVE`, 0 hallazgos críticos/altos), `npm run build` y `npm test` aprobados sin regresiones. |
| **Rediseño UI, tema oscuro, chatbot y configuración de Gemini** · Incorporar layout con barra lateral, tema claro/oscuro, guía de flujo, panel asistente tipo chatbot y gestión segura de API Key de Gemini desde interfaz para agentes. | HU-06, RNF-04, UX | `WorkspaceShell`, `TicketWorkflowGuide`, `useTheme`, `useGsapScrollEffects`, `TicketAssistantPanel` (`/api/ai/assistant`) y `AiSettingsView` (`/api/ai/config*`, tabla cifrada `configuracion_ia`). | Probado con `npm run db:migrate`, `npm run build` (`2,220` módulos), **42/42 pruebas** en PostgreSQL (`npm test`) y Microsoft Edge headless (`1440×900` y `390×844`). |
| **Codex · Refinar el recorrido principal del frontend** · Pulir el registro, la atención y el seguimiento en escritorio y móvil, con la ficha v0.4 como referencia. | HU-01, HU-03, HU-05, HU-11, HU-19, HU-33 y RNF-03 | Formulario primero y comprobante con seguimiento directo. Cola con filtros y conteos por estado, acciones según estado y asignación, detalle con diálogo nativo e historial con nombres legibles. | [Prueba con navegador, Express y PostgreSQL en Sprint 4](sprint-4.md#evidencia-de-verificación-y-despliegue-local). Revisión de usabilidad con una persona del proceso pendiente. |
| **Codex · Estilos y confirmaciones** · Dar al Help Desk un estilo sencillo con profundidad en los botones y avisos de validación, según la ficha v0.4. | HU-01, HU-04, HU-05, HU-06, HU-11, HU-33 y RNF-03 | Paleta verde petróleo en ambos temas, transiciones 3D breves y avisos de éxito tras la respuesta de la API. Los errores de edición identifican el campo que debe corregirse. | [Prueba de confirmaciones, teclado y temas en Sprint 4](sprint-4.md#evidencia-de-verificación-y-despliegue-local). Revisión de usabilidad con una persona del proceso pendiente. |
| **Antigravity · Portada principal, navegación superior, parallax GSAP, login validado y Penpot MCP** · Rediseñar la portada con banner hero e imágenes con desplazamiento, mover los módulos al `<nav>` superior, reforzar las validaciones de acceso e instalar `@penpot/mcp`. | Entregable 6, HU-01..HU-06, HU-14, RNF-03 | `LandingView.jsx`, `portal.css`, `auth.validation.js`, `LoginView.jsx`, `WorkspaceShell.jsx` con navegación superior, 4 imágenes editoriales en `client/public/images/` y [guía Penpot MCP](sprint-3/diseno-ui/penpot-mcp-diseno.md). | 56/56 pruebas (`48` BD + `8` validación), `npm run build` (`2224` módulos) y 11 capturas reales en [`docs/sprint-3/evidencias-interfaz/`](sprint-3/evidencias-interfaz/README.md) (`0` errores consola, `0` desbordamiento a `390px`). |
