# Sprint 2 · Backend

Implementar RF-01 a RF-06 con Node.js, API REST y PostgreSQL. Entregar el esquema, la configuración reproducible, el contrato, la colección Postman y evidencia de las comprobaciones ejecutadas. Mantener alias e IDs de la ficha y enlazar cada caso con HU-01 a HU-06.

## Entrega y verificación

| Artefacto | Evidencia obtenida |
| --- | --- |
| PostgreSQL | Migración inicial de cuatro tablas aplicada en una instancia local dedicada de PostgreSQL 18. Se cargaron tres cuentas ficticias con un sembrado habilitado solo para desarrollo. |
| Node.js y Express | API de sesión, permisos, tickets, historial y sugerencia implementada en Antigravity IDE. La salud respondió `200` desde el proceso de API con conexión a PostgreSQL. |
| Integración automatizada | `npm test` ejecutó **35 pruebas**, todas aprobadas. Incluye doble asignación concurrente, permiso de registro, aislamiento de tickets, cancelación, sesión invalidada, sugerencia reservada al agente asignado y fallback con Gemini simulado. |
| Postman | Newman 6.2.3 ejecutó la colección de **23 solicitudes y 40 aserciones**, sin fallos. Usó PostgreSQL local, datos ficticios y el proveedor de demostración. |
| Google AI Studio | Se probaron prompts para definir los cinco casos del experimento de IA. Las pruebas de la aplicación verificaron la heurística, la abstención y la integración simulada del proveedor externo. |

La clasificación con Gemini real queda pendiente de comprobar con una clave de un proyecto autorizado. [Contrato API](api.md) · [Colección Postman](../postman/help-desk.postman_collection.json)

## Repetir Postman localmente

Abre la colección en Postman y define `baseUrl` y `demoPassword` en el entorno local. Newman usa las mismas aserciones. Sustituye `CLAVE_DEMO` por la contraseña de las cuentas ficticias y conserva los valores del entorno fuera de Git.

```sh
npm exec --yes --package=newman@6 -- newman run postman/help-desk.postman_collection.json --env-var "demoPassword=CLAVE_DEMO"
```

## Bitácora de IA

- **Antigravity IDE · ficha v0.2 · HU-01 a HU-06.** Se pidió implementar PostgreSQL, sesiones, operaciones de tickets y sugerencia dentro del workspace. En una segunda revisión se pidió exigir el agente asignado, validar estrictamente orígenes y bloquear el sembrado en producción. Codex revisó el código y volvió a ejecutar la suite y la colección.
- **Google AI Studio · ficha v0.2 · HU-06.** Propuso casos ficticios para clasificar y abstenerse. Se conservaron como escenarios de prueba y se contrastaron con las verificaciones locales.

---

## Experimento de clasificación con IA (HU-06)

Google AI Studio respondió a un experimento con ficha v0.2 y datos ficticios. El primer intento recibió un error de permisos. El segundo, con la búsqueda externa desactivada, produjo casos de prueba. El experimento propone resultados esperados para la función y sus límites.

### Prompt ejecutado

```text
Modo EXPERIMENTO DE IA. Sprint 2 · HU-06 / RF-06 · ficha v0.2 del Help Desk con IA del Equipo 5. La función sugiere una categoría a petición del Agente de soporte asignado. Recibe asunto y descripción ficticios y devuelve una de: hardware, software, red, acceso, otro, o ninguna si hay información insuficiente. El agente escoge y guarda explícitamente, y el selector manual sigue disponible ante error o tiempo agotado. Propón exactamente cinco casos sintéticos: uno de hardware, uno de red, uno de acceso, un caso ambiguo y un caso insuficiente. Para cada caso da asunto, descripción, categoría esperada o necesidad de confirmación y cómo verificarlo en Postman. Incluye aparte el comportamiento observable ante un fallo del proveedor. Da una tabla corta y distingue casos propuestos de cualquier resultado observado. No uses datos reales ni asumas que la API ya se probó.
```

### Casos propuestos, adaptados por el equipo técnico

| Caso | Asunto y descripción sintetizados | Esperado |
| --- | --- | --- |
| IA-01 | Monitor y teclado fallan al mover la tapa del portátil ficticio. | `hardware`, sujeto a confirmación. |
| IA-02 | La conexión Wi-Fi del entorno de prueba es intermitente en varios equipos. | `red`, sujeto a confirmación. |
| IA-03 | Una cuenta demo queda bloqueada y falla el acceso al portal. | `acceso`, sujeto a confirmación. |
| IA-04 | Una aplicación se cierra mientras falla la conexión de red. | Una sola categoría válida o ausencia de sugerencia. El agente decide con más contexto. |
| IA-05 | «No funciona desde ayer» sin datos sobre el equipo o servicio. | Ausencia de sugerencia y selector manual disponible. |

Para validar, consultar la sugerencia, leer el ticket para comprobar que su categoría sigue igual y guardar una categoría con la acción manual. El contrato representa la ausencia de sugerencia con `categoria: null`. Ante un fallo o respuesta inválida del proveedor, comprobar que se mantiene la opción manual.
