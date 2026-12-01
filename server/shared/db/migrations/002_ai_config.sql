-- Migración idempotente para configuración de proveedor de IA y API key de Gemini

CREATE TABLE IF NOT EXISTS configuracion_ia (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    provider VARCHAR(20) NOT NULL DEFAULT 'local' CHECK (provider IN ('local', 'gemini')),
    model VARCHAR(80) NOT NULL DEFAULT 'gemini-2.5-flash',
    api_key_encrypted TEXT,
    api_key_masked VARCHAR(40),
    actualizado_por INTEGER REFERENCES usuarios(id) ON DELETE SET NULL,
    actualizado_en TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
