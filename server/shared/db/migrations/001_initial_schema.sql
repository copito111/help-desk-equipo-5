-- Migración inicial idempotente para Help Desk con IA - Equipo 5

CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(120) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    rol VARCHAR(30) NOT NULL CHECK (rol IN ('solicitante', 'agente')),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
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
    estado VARCHAR(30) NOT NULL DEFAULT 'abierto' CHECK (estado IN ('abierto', 'en_atencion', 'resuelto', 'cancelado')),
    categoria VARCHAR(30) CHECK (categoria IS NULL OR categoria IN ('hardware', 'software', 'red', 'acceso', 'otro')),
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS eventos_ticket (
    id SERIAL PRIMARY KEY,
    ticket_id INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    actor_id INTEGER NOT NULL REFERENCES usuarios(id),
    accion VARCHAR(60) NOT NULL,
    detalle TEXT,
    creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices para optimizar consultas de sesiones, filtros de tickets y trazabilidad de eventos
CREATE INDEX IF NOT EXISTS idx_sesiones_usuario_id ON sesiones(usuario_id);
CREATE INDEX IF NOT EXISTS idx_sesiones_expira_en ON sesiones(expira_en);
CREATE INDEX IF NOT EXISTS idx_tickets_solicitante_id ON tickets(solicitante_id);
CREATE INDEX IF NOT EXISTS idx_tickets_agente_id ON tickets(agente_id);
CREATE INDEX IF NOT EXISTS idx_tickets_estado ON tickets(estado);
CREATE INDEX IF NOT EXISTS idx_eventos_ticket_id ON eventos_ticket(ticket_id);
