# Sistema de diseño, portada principal y validaciones · Sprint 3

Documentación técnica de la interfaz gráfica responsive en **React 19 + Vite + GSAP** (entregable 6 de `entregables_proyecto_desarrollo_software.md`).

## 1. Dirección visual y tokens

- **Paleta editorial técnica:** Verde petróleo (`#0F766E` / `#0C6B60`), pizarra profunda (`#0B1520` / `#142522`), superficies limpias (`#F2F6F4` / `#FFFFFF`), acentos semánticos de estado (ámbar `#B45309`, éxito `#17603B`, error `#B91C1C`) y modo oscuro completo (`html[data-theme="dark"]`).
- **Tipografía:** `Plus Jakarta Sans` para interfaz y titulares (`text-wrap: balance`) + `JetBrains Mono` con `font-variant-numeric: tabular-nums` para códigos `HD-XXXX`, contadores y marcas temporales.
- **Imágenes editoriales en `client/public/images/`:**
  - `hero-banner.jpg`: Banner hero panorámico con desplazamiento parallax (`GSAP ScrollTrigger`).
  - `module-tickets.png`, `module-ai.jpg` y `module-security.png`: Ilustraciones editoriales de los 3 módulos principales con desplazamiento parallax sincronizado al scroll y respeto estricto de `prefers-reduced-motion`.

## 2. Arquitectura de navegación superior

1. **Portada principal ([LandingView.jsx](../../../client/src/domains/portal/LandingView.jsx)):**
   - Barra de navegación fija superior (`<header>` + `<nav>`) con enlaces a **Inicio**, **Módulos**, **Flujo de tickets** y **Seguridad e IA**, selector de tema claro/oscuro y acceso directo a **Iniciar sesión** (o **Ir a mi panel** si hay sesión activa).
   - Menú móvil colapsable para pantallas estrechas (`390×844`) sin desbordamiento horizontal.
2. **Espacio de trabajo autenticado ([WorkspaceShell.jsx](../../../client/src/shared/ui/WorkspaceShell.jsx)):**
   - Barra de navegación superior con los módulos del rol activo en la parte superior:
     - **Solicitante:** `Inicio` (portal), `Nueva solicitud` (`HU-01`) y `Mis solicitudes` (`HU-03`, `HU-04`).
     - **Agente de soporte:** `Inicio` (portal), `Cola de tickets` (`HU-05`) y `Asistente Gemini IA` (`HU-06`).
   - Controles rápidos para el panel lateral **Asistente**, tema claro/oscuro, perfil y cierre de sesión.

## 3. Validaciones integrales en Login, Registro y formularios

Implementadas de forma simétrica en cliente ([auth.validation.js](../../../client/src/domains/auth/auth.validation.js), [ticket.validation.js](../../../client/src/domains/tickets/ticket.validation.js)) y servidor ([auth.validators.js](../../../server/domains/auth/auth.validators.js), [ticket.validators.js](../../../server/domains/tickets/ticket.validators.js)), cubiertas por pruebas automatizadas en [tests/validation.test.js](../../../tests/validation.test.js) y [tests/backend.test.js](../../../tests/backend.test.js):

| Campo | Validaciones aplicadas en cliente y servidor | Retroalimentación visual y accesible |
| --- | --- | --- |
| **Nombre completo** (`Crear cuenta`) | Obligatorio (no vacío ni solo espacios), rango **3–120** caracteres tras `trim`, solo letras (con tildes/`ñ`), espacios simples, `.`, `-` o `'`; rechaza números, símbolos extraños, caracteres de control y espacios dobles. | Contador `len / 120`, checklist de 4 reglas en tiempo real, `aria-invalid` y `role="alert"`. |
| **Correo electrónico** (`Iniciar sesión` y `Crear cuenta`) | Obligatorio (no vacío ni solo espacios), sin espacios internos ni extremos, sin caracteres de control, rango **6–255** caracteres, caracteres permitidos (`a-z`, `0-9`, `._%+-@`), sin `..` consecutivos, estructura `usuario@dominio.ext` y unicidad en PostgreSQL (`409 Conflict` si ya existe). | Contador `len / 255`, lista de 4 reglas verificadas en tiempo real, borde semántico, `aria-invalid` y `role="alert"`. |
| **Contraseña** (`Iniciar sesión` y `Crear cuenta`) | Obligatoria (no vacía ni solo espacios), sin espacios en blanco ni caracteres de control, rango **8–128** caracteres, mínimo 1 mayúscula (`A-Z`), 1 minúscula (`a-z`), 1 número (`0-9`) y 1 símbolo especial (`!@#$...`). | Contador `len / 128`, medidor de fortaleza en 3 tramos (`Básica` / `Intermedia` / `Fuerte`), checklist interactivo de 6 reglas y botón accesible mostrar/ocultar. |
| **Confirmar contraseña** (`Crear cuenta`) | Obligatoria y coincidencia exacta con `password`. Al registrarse, el servidor fuerza siempre `rol = 'solicitante'` (previene escalada de privilegios) y crea sesión `httpOnly` atómicamente. | Aviso en vivo de coincidencia, botón mostrar/ocultar e indicador de perfil asignado. |
| **Asunto y descripción** (`CreateTicketForm.jsx`, `SolicitanteTicketModal.jsx`) | Recorte de espacios exteriores (`trim`), rechazo de vacíos o solo espacios, rechazo de caracteres de control invisibles y rangos estrictos (**1–120** en asunto, **1–2000** en descripción). | Mensajes por campo (`CA-02`), conservación del texto válido ingresado, foco automático al campo con error y contador en vivo. |
