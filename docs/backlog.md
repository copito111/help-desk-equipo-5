# Product Backlog · MVP de cuatro sprints

Todos los casos usan actores y datos ficticios. Los criterios de HU-01 preservan los IDs usados en AI Studio y Stitch.

| ID | Prioridad | Historia | Sprint de entrega | Verificación |
| --- | --- | --- | --- | --- |
| HU-01 | 1 | Como Solicitante, registro una solicitud propia y recibo un ticket para saber que fue recibida. | Diseño 1, API 2, UI 3 | CA-01 envío válido con número `HD-0001` simulado en el prototipo y número único en API. CA-02 mensaje por campo vacío, espacios o longitud excedida, con el otro campo conservado. CA-03 cuenta sin permiso ve un aviso y no se crea un ticket. |
| HU-02 | 2 | Como miembro del equipo, ingreso y salgo para usar las funciones de mi rol. | API 2, UI 3 | Credenciales válidas habilitan la sesión del rol correcto. Credenciales incorrectas devuelven un error genérico. Tras salir, una petición protegida exige otra sesión. |
| HU-03 | 3 | Como Solicitante, veo mis tickets y su historial para saber en qué estado están. | API 2, UI 3 | El listado y el detalle se limitan al titular. El filtro de estado funciona y consultar un ticket de otra cuenta no expone datos. |
| HU-04 | 4 | Como Solicitante, edito o cancelo mi ticket abierto si cambian mis necesidades. | API 2, UI 3 | Solo el titular cambia texto o cancela en `Abierto`. Después de tomarlo, la API rechaza esas operaciones. La cancelación se refleja en listado e historial. |
| HU-05 | 5 | Como Agente de soporte, tomo tickets y registro su resolución para mantener trazable la atención. | API 2, UI 3 | Un solo agente puede tomar cada ticket. Solo el asignado puede resolverlo y guardar la categoría. Se muestran estado, responsable e historial. |
| HU-06 | 6 | Como Agente, consulto una categoría sugerida y decido qué categoría guardar. | API 2, UI 3 | La sugerencia se identifica por origen y el ticket conserva su categoría hasta confirmar manualmente. Ante un fallo, se puede elegir y guardar una categoría. |
| ENT-04 | 7 | Como equipo, pruebo, despliego y sustento el MVP. | 4 | Casos funcionales y de integración registrados. Construcción reproducible, entorno de despliegue comprobado y guion para modificar y explicar un cambio en vivo. |

Los requisitos transversales se validan en el Sprint 4. Las decisiones de alcance y la evidencia quedan vinculadas en [seguimiento por sprint](herramientas.md).
