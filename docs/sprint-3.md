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

### Componentes y módulos construidos
| Archivo | Responsabilidad |
|---|---|
| [client/index.html](file:///c:/Users/ctama/Documents/Codex/2026-11-30/mir/outputs/help-desk-equipo-5/client/index.html) | Plantilla base HTML5 con viewport móvil, fuentes del sistema y montaje en `#root`. |
| [client/src/index.css](file:///c:/Users/ctama/Documents/Codex/2026-11-30/mir/outputs/help-desk-equipo-5/client/src/index.css) | Sistema de diseño inspirado en Stitch: azul cobalto institucional (`#1e3a8a`, `#1d4ed8`), superficies claras (`#ffffff`, `#f8fafc`), estados de foco visibles, alertas accesibles y adaptación responsive (desde 390px móvil hasta escritorio). |
| [client/src/api.js](file:///c:/Users/ctama/Documents/Codex/2026-11-30/mir/outputs/help-desk-equipo-5/client/src/api.js) | Cliente HTTP con `fetch`, envío de cookies de sesión (`credentials: 'include'`), captura estandarizada de errores `{ mensaje, campos }` y reseteo automático de sesión ante respuestas `401`. |
| [client/src/components/Badge.jsx](file:///c:/Users/ctama/Documents/Codex/2026-11-30/mir/outputs/help-desk-equipo-5/client/src/components/Badge.jsx) | Badges de estado con texto explícito (`Abierto`, `En atención`, `Resuelto`, `Cancelado`) y badges de categoría técnica, garantizando accesibilidad sin depender exclusivamente del color. |
| [client/src/components/LoginView.jsx](file:///c:/Users/ctama/Documents/Codex/2026-11-30/mir/outputs/help-desk-equipo-5/client/src/components/LoginView.jsx) | Pantalla de inicio de sesión con validación de correo y contraseña, mensajes de error junto al campo, alertas `role="alert"` y selectores de demostración rápida para cuentas sembradas. |
| [client/src/components/SolicitanteView.jsx](file:///c:/Users/ctama/Documents/Codex/2026-11-30/mir/outputs/help-desk-equipo-5/client/src/components/SolicitanteView.jsx) | Módulo del Solicitante: formulario de registro (HU-01) con contadores de caracteres y confirmación con número HD; listado de tickets propios con filtro de estado (HU-03), detalle cronológico de eventos y acciones de edición o cancelación lógica si el ticket sigue abierto (HU-04). |
| [client/src/components/AgenteView.jsx](file:///c:/Users/ctama/Documents/Codex/2026-11-30/mir/outputs/help-desk-equipo-5/client/src/components/AgenteView.jsx) | Módulo del Agente de soporte: visualización de la cola general con filtro de estado (HU-03), toma atómica de solicitudes (HU-05), solicitud de sugerencia de categoría por IA con procedencia explícita y fallback manual (HU-06), confirmación manual de categoría y resolución del ticket (HU-05). |
| [client/src/App.jsx](file:///c:/Users/ctama/Documents/Codex/2026-11-30/mir/outputs/help-desk-equipo-5/client/src/App.jsx) | Orquestador principal de estado de sesión, cabecera institucional, cierre de sesión y enrutamiento contextual según rol (`solicitante` o `agente`). |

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
   - Salida: 21 módulos transformados exitosamente en `dist/` (HTML, bundles CSS y JS minificados, 0 errores sintácticos o de importación).
2. **Suite de pruebas automatizadas (`npm test`):**
   - Ejecutado: `node --env-file-if-exists=.env --test tests/**/*.test.js`
   - Resultado: **35 pruebas unitarias y de integración superadas (0 fallos)** en 1.5 s.
   - Incluye comprobación del servicio estático de `dist/index.html` en Express y preservación de errores JSON 404 en rutas `/api/*`.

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

La prueba usó cuentas y tickets ficticios. Newman volvió a ejecutar la colección de Postman contra el servidor integrado con 23 solicitudes y 40 aserciones, sin fallos. [Evidencia de HU-01](evidencia-hu-01.md#verificación-del-flujo-en-la-aplicación-local)
