# Sprint 4 · Pruebas, despliegue y sustentación

## Criterios de cierre

- Ejecutar pruebas automatizadas de API, integración con PostgreSQL y el recorrido de interfaz ejecutable en el navegador. Registrar resultados y entorno.
- Revisar el formulario con teclado y un tamaño móvil. Registrar una validación de usabilidad con una persona del proceso cuando se realice.
- Construir el frontend, verificar la configuración de despliegue, iniciar la aplicación con una base PostgreSQL y comprobar la salud y el ingreso. Registrar la URL del entorno realmente verificado.
- Revisar las variables locales y conservar los secretos fuera de Git. Configurar HTTPS y cuentas provisionadas para un entorno externo.
- Vincular la evidencia y la bitácora al PR de la entrega que llega a `QA`.
- Usar el [guion de sustentación](sustentacion.md) y demostrar el cambio en vivo. El PR `QA → main` se abre al cumplirse el plazo y los criterios de los cuatro sprints.

## Evidencia de verificación y despliegue local

| Comprobación | Evidencia obtenida el 30 de noviembre de 2026 |
| --- | --- |
| Construcción del MVP y pruebas automatizadas | `npm run build` completó el cliente. `npm test` pasó 35 pruebas de API e integración con PostgreSQL. |
| Postman y navegación | Newman pasó 40 aserciones en 23 solicitudes. En el navegador se verificó el ticket `HD-0005` desde la validación del formulario hasta su resolución y se revisó la vista a 390 px. [Recorrido](sprint-3.md#6-recorrido-verificado-en-el-navegador) |
| Teclado · RNF-03, HU-07, HU-08 y HU-11 | En `127.0.0.1:3100`, `Tab` y `Enter` permitieron iniciar sesión como solicitante y registrar una solicitud ficticia. En la primera prueba el foco volvía a la página al registrar `HD-0008`. Tras la corrección se repitió el recorrido. Con ambos campos vacíos el foco pasó a Asunto. Al omitir solo la descripción, se conservó el asunto y el foco pasó a Descripción. La confirmación de `HD-0009` recibió el foco y mostró el estado Abierto. `Tab` llegó a Ver seguimiento y Crear otra solicitud devolvió el foco a Asunto. La compilación y las 35 pruebas automatizadas volvieron a pasar. |
| HU-19 / CU-19 / RF-25 · Mis solicitudes | Se probó el frontend compilado en el navegador con respuestas controladas de una API local de QA. Un `503` mostró el aviso y el botón Reintentar consulta. Al activar el botón con `Enter`, la consulta conservó el filtro y una respuesta válida con `tickets: []` mostró el estado vacío. Un `200` sin el arreglo mostró el aviso de error. Al cambiar de En atención a Resuelto, se conservó la lista de Resuelto tras recibir el error tardío de En atención. La compilación y las 35 pruebas contra PostgreSQL pasaron. |
| Arranque en modo producción | En una instancia local temporal, `/` y el ingreso respondieron `200`, PostgreSQL reportó salud `ok` y la cookie tuvo las marcas `Secure`, `HttpOnly` y `SameSite=Lax`. |
| Despliegue y sustentación | [Guía de despliegue](despliegue.md) y [guion para la demostración y el cambio en vivo](sustentacion.md). |

El despliegue comprobado es local. La URL de demostración en este equipo es `http://127.0.0.1:3100/` mientras el proceso esté activo. El despliegue público requiere un servidor autorizado con HTTPS. La validación con una persona del proceso y la aprobación de entrega son actividades del equipo. El PR final a `main` sigue el plazo acordado.
