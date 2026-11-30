# Experimento de clasificación · Sprint 2 · HU-06

Google AI Studio respondió a un experimento con ficha v0.2 y datos ficticios. El primer intento recibió un error de permisos. El segundo, con la búsqueda externa desactivada, produjo casos de prueba. El experimento propone resultados esperados para la función y sus límites.

## Prompt ejecutado

```text
Modo EXPERIMENTO DE IA. Sprint 2 · HU-06 / RF-06 · ficha v0.2 del Help Desk con IA del Equipo 5. La función sugiere una categoría a petición del Agente de soporte asignado. Recibe asunto y descripción ficticios y devuelve una de: hardware, software, red, acceso, otro, o ninguna si hay información insuficiente. El agente escoge y guarda explícitamente, y el selector manual sigue disponible ante error o tiempo agotado. Propón exactamente cinco casos sintéticos: uno de hardware, uno de red, uno de acceso, un caso ambiguo y un caso insuficiente. Para cada caso da asunto, descripción, categoría esperada o necesidad de confirmación y cómo verificarlo en Postman. Incluye aparte el comportamiento observable ante un fallo del proveedor. Da una tabla corta y distingue casos propuestos de cualquier resultado observado. No uses datos reales ni asumas que la API ya se probó.
```

## Casos propuestos, adaptados por el equipo técnico

| Caso | Asunto y descripción sintetizados | Esperado |
| --- | --- | --- |
| IA-01 | Monitor y teclado fallan al mover la tapa del portátil ficticio. | `hardware`, sujeto a confirmación. |
| IA-02 | La conexión Wi-Fi del entorno de prueba es intermitente en varios equipos. | `red`, sujeto a confirmación. |
| IA-03 | Una cuenta demo queda bloqueada y falla el acceso al portal. | `acceso`, sujeto a confirmación. |
| IA-04 | Una aplicación se cierra mientras falla la conexión de red. | Una sola categoría válida o ausencia de sugerencia. El agente decide con más contexto. |
| IA-05 | «No funciona desde ayer» sin datos sobre el equipo o servicio. | Ausencia de sugerencia y selector manual disponible. |

Para validar, consultar la sugerencia, leer el ticket para comprobar que su categoría sigue igual y guardar una categoría con la acción manual. El contrato representa la ausencia de sugerencia con `categoria: null`. Ante un fallo o respuesta inválida del proveedor, comprobar que se mantiene la opción manual. Leer los resultados de ejecución en la bitácora del [Sprint 2](sprint-2.md).
