# Arquitectura y modelos · Sprint 1

React consume una API REST en Node.js con Express. La API valida entradas, aplica permisos y ejecuta consultas parametrizadas en PostgreSQL. El navegador recibe una cookie de sesión de mismo origen. La sugerencia de categoría se solicita al servidor desde el detalle del agente y el resultado vuelve al formulario para revisión humana. En producción, Express sirve los recursos compilados de React para conservar el mismo origen.

```mermaid
flowchart LR
    U[Solicitante o agente] --> W[Interfaz React]
    W -->|JSON y cookie de sesión| A[API REST Node.js]
    A -->|Consultas y transacciones| P[(PostgreSQL)]
    A -->|Sugerencia optativa| G[Proveedor de categorías]
    G -->|Categoría sugerida| A
```

## Modelo entidad-relación

```mermaid
erDiagram
    USUARIOS ||--o{ SESIONES : autentica
    USUARIOS ||--o{ TICKETS : solicita
    USUARIOS |o..o{ TICKETS : atiende
    TICKETS ||--o{ EVENTOS_TICKET : registra
    USUARIOS ||--o{ EVENTOS_TICKET : ejecuta
    USUARIOS |o..o| CONFIGURACION_IA : configura
    USUARIOS {
        integer id PK
        text nombre
        text email UK
        text password_hash
        text rol
    }
    SESIONES {
        text token_hash PK
        integer usuario_id FK
        timestamptz expira_en
    }
    TICKETS {
        integer id PK
        integer solicitante_id FK
        integer agente_id FK
        text asunto
        text descripcion
        text estado
        text categoria
        timestamptz creado_en
        timestamptz actualizado_en
    }
    EVENTOS_TICKET {
        integer id PK
        integer ticket_id FK
        integer actor_id FK
        text accion
        text detalle
        timestamptz creado_en
    }
    CONFIGURACION_IA {
        integer id PK
        text provider
        text model
        text api_key_encrypted
        text api_key_masked
        integer actualizado_por FK
        timestamptz actualizado_en
    }
```

El identificador público del ticket se deriva del ID con el prefijo `HD-` mediante la función `fn_ticket_numero(id)`. Su unicidad depende de la clave primaria. `agente_id` y `categoria` pueden quedar vacíos mientras el ticket esté abierto. La cancelación conserva el historial. La tabla `configuracion_ia` (`002_ai_config.sql`) almacena un único registro (`id = 1`) con el proveedor activo (`local` o `gemini`), el modelo seleccionado y la clave API cifrada de forma segura en servidor (`api_key_encrypted`), exponiendo únicamente su máscara (`api_key_masked`). La migración `003_database_hardening_and_views.sql` añade restricciones `CHECK` de consistencia, cobertura total de 12 índices, el trigger `trg_tickets_actualizado_en` y las vistas operativas (`vw_tickets_detalle`, `vw_resumen_cola` y `vw_historial_tickets`).

- [Diagrama MER conceptual en PNG (Sprint 1)](sprint-1/diagramas-generales/09-Entidad-relacion.png)
- [Diagrama MER físico PostgreSQL en PNG (Sprint 2)](sprint-2/base-de-datos/MER-help-desk-postgresql.png)
- [Diccionario completo de datos PostgreSQL](sprint-2/base-de-datos/modelo-datos-postgresql.md) y [scripts SQL consolidados](../database/README.md)

## Casos de uso

```mermaid
flowchart LR
    S((Solicitante))
    A((Agente de soporte))
    subgraph HD[Help Desk con IA]
      U2([HU-02 Iniciar y cerrar sesión])
      U1([HU-01 Registrar solicitud])
      U3([HU-03 Consultar tickets e historial])
      U4([HU-04 Editar o cancelar solicitud propia])
      U5([HU-05 Tomar o resolver ticket])
      U6([HU-06 Sugerir y confirmar categoría])
    end
    S --- U2 & U1 & U3 & U4
    A --- U2 & U3 & U5 & U6
```

## Diagrama de clases del dominio

```mermaid
classDiagram
    class Usuario {
      +id
      +nombre
      +email
      +rol
    }
    class Sesion {
      +tokenHash
      +expiraEn
    }
    class Ticket {
      +id
      +numero
      +asunto
      +descripcion
      +estado
      +categoria
    }
    class EventoTicket {
      +accion
      +detalle
      +creadoEn
    }
    class ServicioCategoria {
      +sugerir(asunto, descripcion)
    }
    Usuario "1" --> "0..*" Sesion : inicia
    Usuario "1" --> "0..*" Ticket : solicita
    Usuario "0..1" --> "0..*" Ticket : atiende
    Usuario "1" --> "0..*" EventoTicket : ejecuta
    Ticket "1" *-- "1..*" EventoTicket : conserva
    ServicioCategoria ..> Ticket : propone categoría
```

El diagrama representa responsabilidades del dominio. La implementación puede representarlas con datos y funciones de JavaScript.

## Estados

```mermaid
stateDiagram-v2
    [*] --> Abierto: Solicitante registra
    Abierto --> En_atencion: Agente toma el ticket
    Abierto --> Cancelado: Solicitante cancela
    En_atencion --> Resuelto: Agente asignado resuelve
    Cancelado --> [*]
    Resuelto --> [*]
```

## Estructura modular por dominios

El código de backend (`server/`) y frontend (`client/src/`) está organizado por **dominios de negocio** (vertical slices) en lugar de agruparse por capas técnicas genéricas:

```text
server/
├── app.js                         # Ensamblado HTTP, middlewares transversales y manejo de errores
├── server.js                      # Arranque HTTP (HOST/PORT) y limpieza periódica de sesiones
├── shared/                        # Infraestructura reutilizable entre dominios
│   ├── db/                        # Pool PostgreSQL, transacciones, migraciones SQL y seed controlado
│   └── http/                      # Cookies, CORS/Origin y errores de dominio HTTP
└── domains/
    ├── auth/                      # Identidad y sesiones (crypto, session, middleware, rate-limit, service, routes)
    ├── tickets/                   # Mesa de ayuda (constants, validators, repository, service, routes)
    ├── ai/                        # Clasificación, config Gemini cifrada y chatbot (constants, config, gemini-provider, assistant, service, routes)
    └── health/                    # Verificación de salud del sistema y conectividad PostgreSQL

client/src/
├── App.jsx                        # Orquestador de sesión, tema claro/oscuro, panel asistente y rutas por rol
├── shared/
│   ├── api/httpClient.js          # Cliente fetch con cookies de sesión y captura de 401
│   ├── hooks/                     # useGsapScrollEffects (ScrollTrigger), useTheme (claro/oscuro)
│   └── ui/                        # WorkspaceShell (sidebar + topbar Apple), TicketWorkflowGuide, Badge, TicketCard, TicketTimeline
└── domains/
    ├── auth/                      # auth.api.js, LoginView.jsx
    ├── tickets/                   # tickets.api.js, CreateTicketForm.jsx, SolicitanteView.jsx, modals, AgenteView.jsx
    └── ai/                        # ai.api.js, CategorySuggestionPanel.jsx, AiSettingsView.jsx, TicketAssistantPanel.jsx
```

Esta separación aisla las reglas de negocio, validaciones y repositorios SQL dentro de cada dominio, manteniendo las rutas HTTP y vistas de React delgadas y fáciles de probar.
