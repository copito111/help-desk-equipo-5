-- ============================================================================
-- Help Desk con IA · Equipo 5
-- Script consolidado de creación de base de datos PostgreSQL (v0.4)
-- Equivalente unificado a las migraciones 001, 002 y 003 en server/shared/db/migrations/
-- Compatible con PostgreSQL 16+ / 18+ (psql y pgAdmin 4) · Ejecución idempotente
-- ============================================================================
-- Uso sugerido en psql:
--   createdb -U postgres helpdesk_db
--   psql -U postgres -d helpdesk_db -f database/01_schema_completo.sql
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Tablas del dominio
-- ----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    rol VARCHAR(30) NOT NULL CHECK (rol IN ('solicitante', 'agente')),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_usuarios_nombre_not_blank
        CHECK (char_length(btrim(nombre)) BETWEEN 1 AND 120),
    CONSTRAINT chk_usuarios_email_format
        CHECK (email = lower(btrim(email)) AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')
);

CREATE TABLE IF NOT EXISTS sesiones (
    token_hash VARCHAR(128) PRIMARY KEY,
    usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    expira_en TIMESTAMPTZ NOT NULL,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tickets (
    id SERIAL PRIMARY KEY,
    solicitante_id INTEGER NOT NULL REFERENCES usuarios(id),
    agente_id INTEGER REFERENCES usuarios(id),
    asunto VARCHAR(120) NOT NULL,
    descripcion VARCHAR(2000) NOT NULL,
    estado VARCHAR(30) NOT NULL DEFAULT 'abierto'
        CHECK (estado IN ('abierto', 'en_atencion', 'resuelto', 'cancelado')),
    categoria VARCHAR(30)
        CHECK (categoria IS NULL OR categoria IN ('hardware', 'software', 'red', 'acceso', 'otro')),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_tickets_asunto_not_blank
        CHECK (char_length(btrim(asunto)) BETWEEN 1 AND 120),
    CONSTRAINT chk_tickets_descripcion_not_blank
        CHECK (char_length(btrim(descripcion)) BETWEEN 1 AND 2000),
    CONSTRAINT chk_tickets_estado_agente_consistente
        CHECK (
            (estado = 'abierto' AND agente_id IS NULL)
            OR (estado = 'en_atencion' AND agente_id IS NOT NULL)
            OR (estado = 'resuelto' AND agente_id IS NOT NULL)
            OR (estado = 'cancelado')
        )
);

CREATE TABLE IF NOT EXISTS eventos_ticket (
    id SERIAL PRIMARY KEY,
    ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    actor_id INTEGER NOT NULL REFERENCES usuarios(id),
    accion VARCHAR(60) NOT NULL,
    detalle TEXT,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_eventos_ticket_accion_valida
        CHECK (accion IN ('creacion', 'edicion', 'cancelacion', 'asignacion', 'cambio_categoria', 'resolucion'))
);

CREATE TABLE IF NOT EXISTS configuracion_ia (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    provider VARCHAR(20) NOT NULL DEFAULT 'local' CHECK (provider IN ('local', 'gemini')),
    model VARCHAR(80) NOT NULL DEFAULT 'gemini-2.5-flash',
    api_key_encrypted TEXT,
    api_key_masked VARCHAR(40),
    actualizado_por INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 2. Índices (llaves foráneas, consultas compuestas e índice parcial de cola)
-- ----------------------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_sesiones_usuario_id
    ON sesiones (usuario_id);

CREATE INDEX IF NOT EXISTS idx_sesiones_expira_en
    ON sesiones (expira_en);

CREATE INDEX IF NOT EXISTS idx_tickets_solicitante_id
    ON tickets (solicitante_id);

CREATE INDEX IF NOT EXISTS idx_tickets_agente_id
    ON tickets (agente_id);

CREATE INDEX IF NOT EXISTS idx_tickets_estado
    ON tickets (estado);

CREATE INDEX IF NOT EXISTS idx_tickets_estado_creado_desc
    ON tickets (estado, creado_en DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_tickets_solicitante_estado_creado
    ON tickets (solicitante_id, estado, creado_en DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_tickets_abiertos_cola
    ON tickets (creado_en DESC, id DESC)
    WHERE estado = 'abierto';

CREATE INDEX IF NOT EXISTS idx_eventos_ticket_id
    ON eventos_ticket (ticket_id);

CREATE INDEX IF NOT EXISTS idx_eventos_ticket_actor_id
    ON eventos_ticket (actor_id);

CREATE INDEX IF NOT EXISTS idx_eventos_ticket_ticket_cronologico
    ON eventos_ticket (ticket_id, creado_en ASC, id ASC);

CREATE INDEX IF NOT EXISTS idx_configuracion_ia_actualizado_por
    ON configuracion_ia (actualizado_por);

-- ----------------------------------------------------------------------------
-- 3. Funciones y trigger
-- ----------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION fn_ticket_numero(p_ticket_id INTEGER)
RETURNS TEXT
LANGUAGE SQL
IMMUTABLE
STRICT
AS $$
    SELECT 'HD-' || lpad(p_ticket_id::TEXT, GREATEST(4, char_length(p_ticket_id::TEXT)), '0');
$$;

CREATE OR REPLACE FUNCTION fn_tickets_set_actualizado_en()
RETURNS TRIGGER
LANGUAGE PLPGSQL
AS $$
BEGIN
    NEW.actualizado_en := NOW();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_tickets_actualizado_en ON tickets;

CREATE TRIGGER trg_tickets_actualizado_en
    BEFORE UPDATE ON tickets
    FOR EACH ROW
    EXECUTE FUNCTION fn_tickets_set_actualizado_en();

-- ----------------------------------------------------------------------------
-- 4. Vistas SQL operativas y de auditoría
-- ----------------------------------------------------------------------------

CREATE OR REPLACE VIEW vw_tickets_detalle AS
SELECT
    t.id,
    fn_ticket_numero(t.id) AS numero,
    t.solicitante_id,
    us.nombre AS solicitante_nombre,
    us.email AS solicitante_email,
    t.agente_id,
    ua.nombre AS agente_nombre,
    ua.email AS agente_email,
    t.asunto,
    t.descripcion,
    t.estado,
    t.categoria,
    t.creado_en,
    t.actualizado_en,
    COUNT(e.id)::INTEGER AS total_eventos
FROM tickets t
JOIN usuarios us ON us.id = t.solicitante_id
LEFT JOIN usuarios ua ON ua.id = t.agente_id
LEFT JOIN eventos_ticket e ON e.ticket_id = t.id
GROUP BY
    t.id,
    us.nombre,
    us.email,
    ua.nombre,
    ua.email;

CREATE OR REPLACE VIEW vw_resumen_cola AS
SELECT
    estado,
    COALESCE(categoria, 'sin_categoria') AS categoria,
    COUNT(*)::INTEGER AS total_tickets,
    MIN(creado_en) AS primer_ticket_en,
    MAX(actualizado_en) AS ultima_actualizacion_en
FROM tickets
GROUP BY estado, COALESCE(categoria, 'sin_categoria');

CREATE OR REPLACE VIEW vw_historial_tickets AS
SELECT
    e.id AS evento_id,
    e.ticket_id,
    fn_ticket_numero(t.id) AS numero_ticket,
    t.asunto AS ticket_asunto,
    t.estado AS ticket_estado_actual,
    e.actor_id,
    u.nombre AS actor_nombre,
    u.rol AS actor_rol,
    e.accion,
    e.detalle,
    e.creado_en
FROM eventos_ticket e
JOIN tickets t ON t.id = e.ticket_id
JOIN usuarios u ON u.id = e.actor_id
ORDER BY e.ticket_id ASC, e.creado_en ASC, e.id ASC;

-- ----------------------------------------------------------------------------
-- 5. Comentarios de catálogo PostgreSQL
-- ----------------------------------------------------------------------------

COMMENT ON TABLE usuarios IS 'Cuentas provisionadas del Help Desk (roles: solicitante y agente).';
COMMENT ON COLUMN usuarios.password_hash IS 'Hash criptográfico scrypt en formato saltHex:hashHex (RNF-01).';
COMMENT ON COLUMN usuarios.rol IS 'Rol autorizado del usuario: solicitante o agente.';

COMMENT ON TABLE sesiones IS 'Sesiones activas basadas en cookie httpOnly; almacena solo el hash SHA-256 del token (RNF-01).';
COMMENT ON COLUMN sesiones.token_hash IS 'Hash SHA-256 hexadecimal del token de sesión.';

COMMENT ON TABLE tickets IS 'Solicitudes de soporte técnico centralizadas del MVP (HU-01 a HU-42).';
COMMENT ON COLUMN tickets.estado IS 'Ciclo de vida: abierto, en_atencion, resuelto o cancelado.';
COMMENT ON COLUMN tickets.categoria IS 'Categoría confirmada por el agente asignado: hardware, software, red, acceso u otro.';

COMMENT ON TABLE eventos_ticket IS 'Bitácora inmutable y cronológica de acciones ejecutadas sobre cada ticket (RNF-09).';
COMMENT ON COLUMN eventos_ticket.accion IS 'Evento registrado: creacion, edicion, cancelacion, asignacion, cambio_categoria o resolucion.';

COMMENT ON TABLE configuracion_ia IS 'Registro único (id = 1) con proveedor de IA activo, modelo y API Key cifrada con AES-256-GCM (RNF-04, RNF-07).';
COMMENT ON COLUMN configuracion_ia.api_key_encrypted IS 'Clave API cifrada en formato ivHex:tagHex:cipherHex usando AI_CONFIG_SECRET.';
COMMENT ON COLUMN configuracion_ia.api_key_masked IS 'Representación enmascarada apta para mostrarse en la interfaz.';

COMMIT;
