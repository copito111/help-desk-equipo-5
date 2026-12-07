# Diseño UI y configuración de Penpot MCP · Sprint 3

Documentación técnica de la instalación, configuración y especificación de pantallas/interacciones del sistema **Help Desk con IA · Equipo 5** usando el servidor oficial **Penpot MCP** (`https://penpot.app/ai/mcp-server`, paquete `@penpot/mcp@2.15.4`).

---

## 1. Instalación y verificación ejecutada

El servidor oficial `@penpot/mcp@2.15.4` fue instalado, compilado y verificado localmente en el equipo de trabajo:

- **Ruta de instalación local:** `%USERPROFILE%\Tools\penpot-mcp` (con lanzador `start-penpot-mcp.ps1`).
- **Registro en Antigravity (`~/.gemini/config/mcp_config.json`):**
  ```json
  {
    "mcpServers": {
      "penpot": {
        "url": "http://localhost:4401/mcp"
      }
    }
  }
  ```
- **Comprobaciones ejecutadas en vivo (6 de diciembre de 2026):**
  - `POST http://localhost:4401/mcp` (`initialize`, protocolo `2025-03-26`) → **HTTP 200 OK** (`serverInfo: penpot 1.0.0`).
  - Herramientas MCP registradas: `high_level_overview`, `penpot_api_info`, `execute_code`, `export_shape` e `import_image`.
  - `GET http://localhost:4400/manifest.json` → **HTTP 200 OK** (`Penpot MCP Plugin`, v2, permisos de lectura/escritura de contenido y librerías).
  - Puente WebSocket activo en `ws://localhost:4402`.

---

## 2. Cómo conectar el lienzo de Penpot (sesión del usuario)

Penpot MCP opera sobre un archivo abierto en el navegador del usuario mediante el **Penpot MCP Plugin**:

1. Ejecutar `%USERPROFILE%\Tools\penpot-mcp\start-penpot-mcp.ps1` (deja activos los puertos `4400`, `4401` y `4402`).
2. Abrir [https://design.penpot.app](https://design.penpot.app), iniciar sesión y abrir un archivo de diseño del proyecto **Help Desk con IA · Equipo 5**.
3. Abrir **Plugins → Cargar plugin por URL** e ingresar `http://localhost:4400/manifest.json` (aceptar el permiso de acceso a red local del navegador si Chromium lo solicita).
4. En el panel del plugin, pulsar **Connect to MCP server** hasta ver el estado **Connected to MCP server** y mantener el panel abierto mientras Antigravity genera o actualiza los artboards.

> **Nota transparente de estado:** La instalación, compilación, handshake HTTP del servidor MCP y el registro en Antigravity quedaron verificados al 100%. La escritura directa de formas en un archivo remoto de `design.penpot.app` requiere una sesión autenticada del usuario con el plugin conectado en su navegador.

---

## 3. Especificación de diseño e interacciones documentadas (basadas en el nuevo frontend)

### Tokens del sistema de diseño para sincronizar en Penpot

| Categoría | Token | Valor | Uso |
| --- | --- | --- | --- |
| Color | `brand.primary` | `#0F766E` / `#0C6B60` | Acciones primarias, navegación activa y focos |
| Color | `surface.hero` | `#0B1520` | Banner hero oscuro y secciones de contraste |
| Color | `surface.light` | `#F2F6F4` / `#FFFFFF` | Fondo de aplicación y tarjetas en tema claro |
| Color | `surface.dark` | `#0C1618` / `#132326` | Fondo y tarjetas en tema oscuro (`data-theme="dark"`) |
| Color | `semantic.success / warning / error` | `#17603B` / `#B45309` / `#B91C1C` | Estados de tickets, reglas cumplidas y alertas |
| Tipografía | `font.ui` / `font.mono` | `Plus Jakarta Sans` / `JetBrains Mono` | Jerarquía UI y referencias `HD-XXXX` |
| Espaciado | `viewport.desktop` / `viewport.mobile` | `1440×900` / `390×844` | Artboards principales de escritorio y móvil |

### Inventario de pantallas e interacciones con evidencia visual

| Artboard / Interacción | Historias / Requisitos | Captura verificada |
| --- | --- | --- |
| **01 · Portada principal y Banner Hero** (nav superior fija + métricas + parallax) | Entregable 6, `RNF-03` | ![Portada Hero](../evidencias-interfaz/01-portada-hero-escritorio.png) |
| **02 · Sección de Módulos con desplazamiento** (bloques editoriales alternados + parallax GSAP) | `HU-01..HU-06` | ![Módulos parallax](../evidencias-interfaz/02-portada-modulos-parallax.png) |
| **03 · Acceso y validaciones en tiempo real** (correo, rango, espacios, composición de contraseña y fortaleza) | `HU-02`, `HU-14`, `HU-15` | ![Login validado](../evidencias-interfaz/03-login-validaciones-en-vivo.png) |
| **04 · Solicitante · Nueva solicitud** (barra superior de módulos + formulario validado `CA-01`/`CA-02`) | `HU-01`, `HU-07..HU-11` | ![Solicitante nueva solicitud](../evidencias-interfaz/04-solicitante-nueva-solicitud-nav-superior.png) |
| **05 · Solicitante · Mis solicitudes** (filtros por estado y detalle/historial propio) | `HU-03`, `HU-19..HU-23` | ![Mis solicitudes](../evidencias-interfaz/05-solicitante-mis-solicitudes.png) |
| **06 · Agente · Cola de atención (tema claro)** (KPIs por estado, badge de abiertos y acciones por rol) | `HU-05`, `HU-29..HU-35` | ![Cola agente claro](../evidencias-interfaz/06-agente-cola-nav-superior.png) |
| **07 · Agente · Cola de atención (tema oscuro)** (`data-theme="dark"` con contraste accesible) | `HU-05`, `HU-06`, UX | ![Cola agente oscuro](../evidencias-interfaz/07-agente-tema-oscuro.png) |
| **08 · Versión móvil responsive (`390×844`)** (menú colapsable, 0 desbordamiento horizontal) | `RNF-03` | ![Móvil 390px](../evidencias-interfaz/08-portada-movil-390px.png) |
| **09 · Registro de nueva cuenta Solicitante** (pestaña Crear cuenta con validaciones en vivo y prevención de escalada de rol) | `POST /api/auth/register`, `RNF-01` | ![Registro cuenta](../evidencias-interfaz/09-registro-cuenta-validaciones.png) |

---

## 4. Prompt listo para ejecutar al conectar el plugin en Penpot

```text
Usa el MCP de Penpot (`high_level_overview` y `execute_code`) para crear los 8 artboards del sistema Help Desk con IA · Equipo 5 en una página llamada "Help Desk v1.0":
- Tokens: verde petróleo #0F766E, fondo hero #0B1520, superficie clara #F2F6F4/#FFFFFF, superficie oscura #0C1618/#132326, tipografía Plus Jakarta Sans y JetBrains Mono.
- Artboards de escritorio (1440×900): 01 Portada Hero con nav superior, 02 Módulos con imágenes, 03 Login con checklist de validaciones, 04 Solicitante Nueva solicitud con nav superior, 05 Solicitante Mis solicitudes, 06 Agente Cola tema claro y 07 Agente Cola tema oscuro.
- Artboard móvil (390×844): 08 Portada y navegación colapsable.
Usa únicamente datos ficticios (solicitante@helpdesk.test, agente@helpdesk.test, HD-0001..HD-0005).
```
