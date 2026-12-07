# Modelo de datos y diccionario PostgreSQL · Sprint 2

Especificación física de la base de datos relacional en **PostgreSQL** para el proyecto **Help Desk con IA · Equipo 5** (ficha de contexto **v0.4**, trazabilidad `HU-01` a `HU-42`, `RF-01` a `RF-48`, `RNF-01` a `RNF-12`).

---

## 1. Modelo Entidad-Relación (MER)

![Modelo Entidad-Relación físico en PostgreSQL](MER-help-desk-postgresql.png)

> También disponible el diagrama editable del Sprint 1 en [09-Entidad-relacion.drawio](../../sprint-1/diagramas-generales/09-Entidad-relacion.drawio) y su versión visual en [09-Entidad-relacion.png](../../sprint-1/diagramas-generales/09-Entidad-relacion.png).

### Relaciones y cardinalidades

| Relación | Origen → Destino | Cardinalidad | Regla de integridad |
| --- | --- | --- | --- |
| `autentica` | `usuarios.id` → `sesiones.usuario_id` | `1 : N` (`0..*`) | `ON DELETE CASCADE` (al eliminar una cuenta se revocan sus sesiones). |
| `solicita` | `usuarios.id` → `tickets.solicitante_id` | `1 : N` (`0..*`) | `NO ACTION / RESTRICT` (protege la trazabilidad histórica del ticket). |
| `atiende` | `usuarios.id` → `tickets.agente_id` | `0..1 : N` (`0..*`) | Opcional (`NULL` mientras el ticket está `abierto` o cancelado sin asignar). |
| `registra` | `tickets.id` → `eventos_ticket.ticket_id` | `1 : N` (`1..*`) | `ON DELETE CASCADE` (cada ticket registra al menos su evento `creacion`). |
| `ejecuta` | `usuarios.id` → `eventos_ticket.actor_id` | `1 : N` (`0..*`) | Identifica al solicitante o agente responsable de cada cambio (`RNF-09`). |
| `configura` | `usuarios.id` → `configuracion_ia.actualizado_por` | `0..1 : 1` | `ON DELETE SET NULL`; tabla singleton con `id = 1`. |

---

## 2. Diccionario de datos

### 2.1 Tabla `usuarios`
Almacena las cuentas provisionadas del sistema para ambos roles aprobados del MVP (`HU-02`, `RF-02`, `RNF-01`).

| Columna | Tipo PostgreSQL | Restricciones | Descripción |
| --- | --- | --- | --- |
| `id` | `SERIAL` (`INTEGER`) | `PK` | Identificador autoincremental único del usuario. |
| `nombre` | `VARCHAR(120)` | `NOT NULL`, `CHECK (char_length(btrim(nombre)) BETWEEN 1 AND 120)` | Nombre visible del solicitante o agente. |
| `email` | `VARCHAR(255)` | `UNIQUE`, `NOT NULL`, `CHECK` minúsculas y formato válido | Correo electrónico único utilizado para iniciar sesión. |
| `password_hash` | `TEXT` | `NOT NULL` | Hash `scrypt` (`saltHex:hashHex`); nunca se guarda texto plano (`RNF-01`). |
| `rol` | `VARCHAR(30)` | `NOT NULL`, `CHECK (rol IN ('solicitante', 'agente'))` | Rol funcional que determina permisos en la API. |
| `creado_en` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Marca temporal UTC de creación del registro. |

### 2.2 Tabla `sesiones`
Persiste las sesiones activas emitidas mediante cookie `httpOnly` (`HU-02`, `HU-16`, `HU-17`, `RNF-01`).

| Columna | Tipo PostgreSQL | Restricciones | Descripción |
| --- | --- | --- | --- |
| `token_hash` | `VARCHAR(128)` | `PK` | Hash SHA-256 hexadecimal del token aleatorio de 32 bytes. |
| `usuario_id` | `INTEGER` | `NOT NULL`, `FK → usuarios(id) ON DELETE CASCADE` | Propietario de la sesión activa. |
| `expira_en` | `TIMESTAMPTZ` | `NOT NULL` | Fecha/hora de vencimiento (24 horas por defecto). |
| `creado_en` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Momento de inicio de sesión. |

### 2.3 Tabla `tickets`
Centraliza las solicitudes de soporte técnico y su ciclo de vida (`HU-01`, `HU-03`, `HU-04`, `HU-05`, `HU-06`).

| Columna | Tipo PostgreSQL | Restricciones | Descripción |
| --- | --- | --- | --- |
| `id` | `SERIAL` (`INTEGER`) | `PK` | Identificador único; deriva el código público `HD-XXXX` vía `fn_ticket_numero(id)`. |
| `solicitante_id` | `INTEGER` | `NOT NULL`, `FK → usuarios(id)` | Solicitante propietario del ticket. |
| `agente_id` | `INTEGER` | `NULL`, `FK → usuarios(id)` | Agente asignado al tomar el ticket (`NULL` en estado `abierto`). |
| `asunto` | `VARCHAR(120)` | `NOT NULL`, `CHECK (char_length(btrim(asunto)) BETWEEN 1 AND 120)` | Resumen corto de la falla o solicitud (`RF-01`). |
| `descripcion` | `VARCHAR(2000)` | `NOT NULL`, `CHECK (char_length(btrim(descripcion)) BETWEEN 1 AND 2000)` | Detalle completo reportado por el solicitante (`RF-01`). |
| `estado` | `VARCHAR(30)` | `NOT NULL`, `DEFAULT 'abierto'`, `CHECK` en 4 estados | `abierto`, `en_atencion`, `resuelto` o `cancelado`. |
| `categoria` | `VARCHAR(30)` | `NULL`, `CHECK` catálogo válido | `hardware`, `software`, `red`, `acceso`, `otro` o `NULL`. |
| `creado_en` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Fecha de registro del ticket. |
| `actualizado_en` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` + trigger `BEFORE UPDATE` | Última modificación registrada en el ticket. |

**Regla de consistencia `chk_tickets_estado_agente_consistente`:**
- Si `estado = 'abierto'` entonces `agente_id IS NULL`.
- Si `estado IN ('en_atencion', 'resuelto')` entonces `agente_id IS NOT NULL`.
- Si `estado = 'cancelado'` se conserva el registro lógico sin eliminación física (`HU-24`, `HU-25`).

### 2.4 Tabla `eventos_ticket`
Historial cronológico inmutable de auditoría para cada solicitud (`HU-22`, `HU-35`, `RNF-02`, `RNF-09`).

| Columna | Tipo PostgreSQL | Restricciones | Descripción |
| --- | --- | --- | --- |
| `id` | `SERIAL` (`INTEGER`) | `PK` | Identificador secuencial del evento. |
| `ticket_id` | `INTEGER` | `NOT NULL`, `FK → tickets(id) ON DELETE CASCADE` | Ticket al que pertenece el evento. |
| `actor_id` | `INTEGER` | `NOT NULL`, `FK → usuarios(id)` | Usuario que ejecutó la acción. |
| `accion` | `VARCHAR(60)` | `NOT NULL`, `CHECK` en 6 acciones válidas | `creacion`, `edicion`, `cancelacion`, `asignacion`, `cambio_categoria` o `resolucion`. |
| `detalle` | `TEXT` | `NULL` | Descripción legible de la acción registrada. |
| `creado_en` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Momento exacto de la operación dentro de la misma transacción SQL. |

### 2.5 Tabla `configuracion_ia`
Registro singleton (`id = 1`) para la administración del proveedor de IA y almacenamiento cifrado de la clave de Gemini (`HU-06`, `RNF-04`, `RNF-07`).

| Columna | Tipo PostgreSQL | Restricciones | Descripción |
| --- | --- | --- | --- |
| `id` | `INTEGER` | `PK`, `CHECK (id = 1)` | Garantiza una única fila de configuración activa. |
| `provider` | `VARCHAR(20)` | `NOT NULL`, `DEFAULT 'local'`, `CHECK (provider IN ('local', 'gemini'))` | Proveedor activo (`local` heurístico o `gemini`). |
| `model` | `VARCHAR(80)` | `NOT NULL`, `DEFAULT 'gemini-2.5-flash'` | Identificador del modelo seleccionado. |
| `api_key_encrypted` | `TEXT` | `NULL` | Clave cifrada con AES-256-GCM (`ivHex:tagHex:cipherHex`). |
| `api_key_masked` | `VARCHAR(40)` | `NULL` | Máscara segura visible en la interfaz (`AIza••••1234`). |
| `actualizado_por` | `INTEGER` | `NULL`, `FK → usuarios(id) ON DELETE SET NULL` | Último agente que actualizó la configuración. |
| `actualizado_en` | `TIMESTAMPTZ` | `NOT NULL`, `DEFAULT NOW()` | Marca temporal de actualización. |

---

## 3. Estrategia de indexación (PostgreSQL)

Todas las llaves foráneas del esquema cuentan con índice (verificado en `database/03_queries_verificacion.sql`), complementadas con índices compuestos y un índice parcial para la cola abierta:

| Índice | Tabla | Columnas / Predicado | Consulta que optimiza |
| --- | --- | --- | --- |
| `idx_sesiones_usuario_id` | `sesiones` | `(usuario_id)` | FK y cierre/búsqueda de sesiones por usuario. |
| `idx_sesiones_expira_en` | `sesiones` | `(expira_en)` | Limpieza periódica de sesiones vencidas. |
| `idx_tickets_solicitante_id` | `tickets` | `(solicitante_id)` | FK y listado propio (`HU-03`). |
| `idx_tickets_agente_id` | `tickets` | `(agente_id)` | FK y seguimiento por agente asignado (`HU-05`). |
| `idx_tickets_estado` | `tickets` | `(estado)` | Conteos y filtros generales por estado. |
| `idx_tickets_estado_creado_desc` | `tickets` | `(estado, creado_en DESC, id DESC)` | Cola filtrada ordenada del más reciente al más antiguo (`HU-30`). |
| `idx_tickets_solicitante_estado_creado` | `tickets` | `(solicitante_id, estado, creado_en DESC, id DESC)` | *Mis solicitudes* con filtro de estado (`HU-20`). |
| `idx_tickets_abiertos_cola` *(parcial)* | `tickets` | `(creado_en DESC, id DESC) WHERE estado = 'abierto'` | Acceso rápido a tickets pendientes de asignación (`HU-29`). |
| `idx_eventos_ticket_id` | `eventos_ticket` | `(ticket_id)` | FK de eventos por ticket. |
| `idx_eventos_ticket_actor_id` | `eventos_ticket` | `(actor_id)` | FK de trazabilidad por actor. |
| `idx_eventos_ticket_ticket_cronologico` | `eventos_ticket` | `(ticket_id, creado_en ASC, id ASC)` | Historial cronológico en `GET /api/tickets/:id` (`HU-22`, `HU-35`). |
| `idx_configuracion_ia_actualizado_por` | `configuracion_ia` | `(actualizado_por)` | FK hacia `usuarios(id)`. |

---

## 4. Funciones, trigger y vistas SQL

- **`fn_ticket_numero(p_ticket_id INTEGER)`**: función `IMMUTABLE STRICT` que genera el código público `HD-0001` a partir de la clave primaria (`HU-11`).
- **`fn_tickets_set_actualizado_en()` + trigger `trg_tickets_actualizado_en`**: actualiza automáticamente `actualizado_en = NOW()` en cada `UPDATE` sobre `tickets`.
- **`vw_tickets_detalle`**: vista operativa con código `HD-xxxx`, datos de solicitante y agente y conteo `total_eventos`.
- **`vw_resumen_cola`**: vista agregada por `estado` y `categoria` para métricas de soporte y sustentación.
- **`vw_historial_tickets`**: vista cronológica de auditoría uniendo `eventos_ticket`, `tickets` y `usuarios`.

---

## 5. Transaccionalidad, concurrencia y seguridad

1. **Atomicidad (`RNF-02`):** Todas las mutaciones de tickets (`creacion`, `edicion`, `cancelacion`, `asignacion`, `cambio_categoria`, `resolucion`) ejecutan el cambio y su evento de historial dentro de la misma transacción `BEGIN ... COMMIT` (con `ROLLBACK` ante error).
2. **Concurrencia sin doble asignación (`HU-31`, `RNF-02`):** La toma de tickets bloquea la fila mediante `SELECT * FROM tickets WHERE id = $1 FOR UPDATE` y actualiza condicionalmente `WHERE id = $2 AND estado = 'abierto'`.
3. **Consultas parametrizadas (`RNF-01`):** El repositorio SQL en `server/domains/` utiliza exclusivamente parámetros posicionales (`$1`, `$2`, ...) en `pg`.
4. **Cifrado y privacidad (`RNF-01`, `RNF-07`):** Contraseñas con `scrypt`, tokens de sesión con `SHA-256` y API Key de Gemini con `AES-256-GCM` mediante `AI_CONFIG_SECRET` fuera de Git.

---

## 6. Scripts y ejecución reproducible

- Migraciones incrementales de la API: [`server/shared/db/migrations/`](../../../server/shared/db/migrations/) (`001`, `002`, `003`).
- Scripts consolidados para `psql` / `pgAdmin 4`: [`database/README.md`](../../../database/README.md) (`01_schema_completo.sql`, `02_seed_demo.sql`, `03_queries_verificacion.sql`).
