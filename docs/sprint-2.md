# Sprint 2 · Backend

Implementar RF-01 a RF-06 con Node.js, API REST y PostgreSQL. Entregar el esquema, la configuración reproducible, el contrato, la colección Postman y evidencia de las comprobaciones ejecutadas. Mantener alias e IDs de la ficha y enlazar cada caso con HU-01 a HU-06.

## Entrega y verificación

| Artefacto | Evidencia obtenida |
| --- | --- |
| PostgreSQL | Migración inicial de cuatro tablas aplicada en una instancia local dedicada de PostgreSQL 18. Se cargaron tres cuentas ficticias con un sembrado habilitado solo para desarrollo. |
| Node.js y Express | API de sesión, permisos, tickets, historial y sugerencia implementada en Antigravity IDE. La salud respondió `200` desde el proceso de API con conexión a PostgreSQL. |
| Integración automatizada | `npm test` ejecutó **33 pruebas**, todas aprobadas. Incluye doble asignación concurrente, permiso de registro, aislamiento de tickets, cancelación, sesión invalidada, sugerencia reservada al agente asignado y fallback con Gemini simulado. |
| Postman | Newman 6.2.3 ejecutó la colección de **23 solicitudes y 40 aserciones**, sin fallos. Usó PostgreSQL local, datos ficticios y el proveedor de demostración. |
| Google AI Studio | Se [probaron prompts para definir los cinco casos](experimento-ia-hu-06.md). Las pruebas de la aplicación verificaron la heurística, la abstención y la integración simulada del proveedor externo. |

La clasificación con Gemini real queda pendiente de comprobar con una clave de un proyecto autorizado. [Contrato API](api.md) · [Colección Postman](../postman/help-desk.postman_collection.json)

## Repetir Postman localmente

Abre la colección en Postman y define `baseUrl` y `demoPassword` en el entorno local. Newman usa las mismas aserciones. Sustituye `CLAVE_DEMO` por la contraseña de las cuentas ficticias y conserva los valores del entorno fuera de Git.

```sh
npm exec --yes --package=newman@6 -- newman run postman/help-desk.postman_collection.json --env-var "demoPassword=CLAVE_DEMO"
```

## Bitácora de IA

- **Antigravity IDE · ficha v0.2 · HU-01 a HU-06.** Se pidió implementar PostgreSQL, sesiones, operaciones de tickets y sugerencia dentro del workspace. En una segunda revisión se pidió exigir el agente asignado, validar estrictamente orígenes y bloquear el sembrado en producción. Codex revisó el código y volvió a ejecutar la suite y la colección.
- **Google AI Studio · ficha v0.2 · HU-06.** Propuso casos ficticios para clasificar y abstenerse. Se conservaron como escenarios de prueba y se contrastaron con las verificaciones locales.
