-- ============================================================================
-- Help Desk con IA · Equipo 5
-- Script de datos ficticios de demostración SOLO para formación / desarrollo local
-- ============================================================================
-- SEGURIDAD (RNF-07):
--   - NO ejecutar en producción.
--   - Este script no contiene contraseñas ni hashes reales.
--   - Para activar el inicio de sesión interactivo con scrypt en las cuentas demo,
--     ejecuta posteriormente: ALLOW_DEV_SEED=true npm run db:seed
-- ============================================================================

BEGIN;

-- 1. Cuentas ficticias base (se respeta el hash si npm run db:seed ya las provisionó)
INSERT INTO usuarios (nombre, email, password_hash, rol)
VALUES
    ('Carlos Solicitante (Demo)', 'solicitante@helpdesk.test', 'DEMO_PLACEHOLDER_EJECUTAR_NPM_RUN_DB_SEED', 'solicitante'),
    ('Ana Agente (Demo)', 'agente@helpdesk.test', 'DEMO_PLACEHOLDER_EJECUTAR_NPM_RUN_DB_SEED', 'agente'),
    ('David Soporte (Demo)', 'agente2@helpdesk.test', 'DEMO_PLACEHOLDER_EJECUTAR_NPM_RUN_DB_SEED', 'agente')
ON CONFLICT (email) DO NOTHING;

-- 2. Configuración inicial de IA en modo local seguro (sin secretos)
INSERT INTO configuracion_ia (id, provider, model, api_key_encrypted, api_key_masked, actualizado_por)
SELECT
    1,
    'local',
    'gemini-2.5-flash',
    NULL,
    NULL,
    u.id
FROM usuarios u
WHERE u.email = 'agente@helpdesk.test'
ON CONFLICT (id) DO NOTHING;

-- 3. Tickets ficticios de demostración (idempotente: solo inserta si no existen tickets previos)
DO $$
DECLARE
    v_solicitante_id INTEGER;
    v_agente1_id INTEGER;
    v_agente2_id INTEGER;
    v_t1 INTEGER;
    v_t2 INTEGER;
    v_t3 INTEGER;
    v_t4 INTEGER;
BEGIN
    IF EXISTS (SELECT 1 FROM tickets LIMIT 1) THEN
        RAISE NOTICE 'La tabla tickets ya contiene registros; se omite la carga de tickets demo.';
        RETURN;
    END IF;

    SELECT id INTO v_solicitante_id FROM usuarios WHERE email = 'solicitante@helpdesk.test';
    SELECT id INTO v_agente1_id FROM usuarios WHERE email = 'agente@helpdesk.test';
    SELECT id INTO v_agente2_id FROM usuarios WHERE email = 'agente2@helpdesk.test';

    -- Ticket 1: Abierto (HU-01 / HU-03)
    INSERT INTO tickets (solicitante_id, asunto, descripcion, estado)
    VALUES (
        v_solicitante_id,
        'Fallo de conexión Wi-Fi en sala de pruebas',
        'La red inalámbrica del ambiente ficticio se desconecta cada diez minutos al abrir el navegador.',
        'abierto'
    )
    RETURNING id INTO v_t1;

    INSERT INTO eventos_ticket (ticket_id, actor_id, accion, detalle)
    VALUES (v_t1, v_solicitante_id, 'creacion', 'Ticket registrado por el solicitante');

    -- Ticket 2: En atención con categoría confirmada (HU-05 / HU-06)
    INSERT INTO tickets (solicitante_id, agente_id, asunto, descripcion, estado, categoria)
    VALUES (
        v_solicitante_id,
        v_agente1_id,
        'Monitor y teclado sin respuesta en estación demo',
        'Al mover la tapa del portátil ficticio la pantalla parpadea y el teclado deja de escribir.',
        'en_atencion',
        'hardware'
    )
    RETURNING id INTO v_t2;

    INSERT INTO eventos_ticket (ticket_id, actor_id, accion, detalle)
    VALUES
        (v_t2, v_solicitante_id, 'creacion', 'Ticket registrado por el solicitante'),
        (v_t2, v_agente1_id, 'asignacion', 'Ticket tomado para atención por el agente Ana Agente (Demo)'),
        (v_t2, v_agente1_id, 'cambio_categoria', 'Categoría asignada a: hardware');

    -- Ticket 3: Resuelto con ciclo de vida completo (HU-05 / HU-33 / HU-42)
    INSERT INTO tickets (solicitante_id, agente_id, asunto, descripcion, estado, categoria)
    VALUES (
        v_solicitante_id,
        v_agente2_id,
        'Cuenta demo bloqueada al ingresar al portal',
        'Después de varios intentos de prueba, la cuenta ficticia muestra aviso de bloqueo al iniciar sesión.',
        'resuelto',
        'acceso'
    )
    RETURNING id INTO v_t3;

    INSERT INTO eventos_ticket (ticket_id, actor_id, accion, detalle)
    VALUES
        (v_t3, v_solicitante_id, 'creacion', 'Ticket registrado por el solicitante'),
        (v_t3, v_agente2_id, 'asignacion', 'Ticket tomado para atención por el agente David Soporte (Demo)'),
        (v_t3, v_agente2_id, 'cambio_categoria', 'Categoría asignada a: acceso'),
        (v_t3, v_agente2_id, 'resolucion', 'Ticket marcado como resuelto por el agente asignado');

    -- Ticket 4: Cancelado lógicamente conservando historial (HU-04 / HU-24 / HU-25)
    INSERT INTO tickets (solicitante_id, asunto, descripcion, estado)
    VALUES (
        v_solicitante_id,
        'Solicitud duplicada de prueba para instalación de editor',
        'Registro de demostración creado para validar la cancelación lógica antes de la asignación.',
        'cancelado'
    )
    RETURNING id INTO v_t4;

    INSERT INTO eventos_ticket (ticket_id, actor_id, accion, detalle)
    VALUES
        (v_t4, v_solicitante_id, 'creacion', 'Ticket registrado por el solicitante'),
        (v_t4, v_solicitante_id, 'cancelacion', 'Ticket cancelado por el solicitante');
END $$;

COMMIT;
