-- ============================================================================
-- Help Desk con IA · Equipo 5
-- Consultas de verificación y auditoría PostgreSQL (Sprint 2 / Sprint 4)
-- ============================================================================

-- 1. Verificar tablas creadas y cantidad de registros
SELECT 'usuarios' AS tabla, COUNT(*) AS total FROM usuarios
UNION ALL
SELECT 'sesiones', COUNT(*) FROM sesiones
UNION ALL
SELECT 'tickets', COUNT(*) FROM tickets
UNION ALL
SELECT 'eventos_ticket', COUNT(*) FROM eventos_ticket
UNION ALL
SELECT 'configuracion_ia', COUNT(*) FROM configuracion_ia
ORDER BY tabla;

-- 2. Consultar detalle completo de tickets mediante la vista operativa
SELECT
    numero,
    estado,
    COALESCE(categoria, 'sin_categoria') AS categoria,
    solicitante_nombre,
    COALESCE(agente_nombre, 'Sin asignar') AS agente_nombre,
    total_eventos,
    asunto
FROM vw_tickets_detalle
ORDER BY id ASC;

-- 3. Resumen agregado de la cola por estado y categoría
SELECT *
FROM vw_resumen_cola
ORDER BY estado, categoria;

-- 4. Historial cronológico completo de auditoría (RNF-09)
SELECT
    numero_ticket,
    actor_nombre,
    actor_rol,
    accion,
    detalle,
    creado_en
FROM vw_historial_tickets;

-- 5. Auditoría técnica: confirmar que NO existen llaves foráneas sin índice (debe retornar 0 filas)
SELECT
    conrelid::regclass AS tabla,
    a.attname AS columna_fk_sin_indice
FROM pg_constraint c
JOIN pg_attribute a
  ON a.attrelid = c.conrelid
 AND a.attnum = ANY(c.conkey)
WHERE c.contype = 'f'
  AND c.connamespace = current_schema()::regnamespace
  AND NOT EXISTS (
      SELECT 1
      FROM pg_index i
      WHERE i.indrelid = c.conrelid
        AND a.attnum = ANY(i.indkey)
  );

-- 6. Listar restricciones CHECK activas sobre las tablas del dominio
SELECT
    conrelid::regclass AS tabla,
    conname AS restriccion,
    pg_get_constraintdef(oid) AS definicion
FROM pg_constraint
WHERE contype = 'c'
  AND connamespace = current_schema()::regnamespace
ORDER BY tabla, conname;
