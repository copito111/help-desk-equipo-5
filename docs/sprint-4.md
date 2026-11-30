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
| Arranque en modo producción | En una instancia local temporal, `/` y el ingreso respondieron `200`, PostgreSQL reportó salud `ok` y la cookie tuvo las marcas `Secure`, `HttpOnly` y `SameSite=Lax`. |
| Despliegue y sustentación | [Guía de despliegue](despliegue.md) y [guion para la demostración y el cambio en vivo](sustentacion.md). |

El despliegue comprobado es local. La URL de demostración en este equipo es `http://127.0.0.1:3100/` mientras el proceso esté activo. El despliegue público requiere un servidor autorizado con HTTPS. La validación con una persona del proceso y la aprobación de entrega son actividades del equipo. El PR final a `main` sigue el plazo acordado.
