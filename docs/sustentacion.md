# Guion de sustentación · Equipo 5

1. Explicar el problema que se quiere validar y mostrar en el SRS cómo se delimitó el MVP.
2. Entrar como Solicitante, enviar datos ficticios, mostrar el número de ticket y demostrar el mensaje por campo cuando falta información.
3. Consultar el estado y el historial. Explicar qué comprueba la API al solicitar un ticket de otra cuenta.
4. Entrar como Agente, tomar el ticket, pedir una categoría, elegir la categoría y resolverlo. Mostrar el historial y explicar el caso en que el proveedor de IA falla.
5. Mostrar la prueba de API y el PR que lleva su evidencia a `QA`. Explicar para qué sirven las ramas y qué evidencia exige el PR final a `main`.

## Cambio en vivo

Cambiar un mensaje de validación de HU-01 en React o el asunto de un caso ficticio de prueba de Postman. Explicar dónde vive la validación de servidor, ejecutar el caso positivo y el negativo y comparar el resultado con CA-02. Cada integrante debe indicar qué commit, prueba o entregable preparó en realidad.

### Guía rápida verificada para la demostración

1. **Mensaje en cliente (React):** `client/src/components/SolicitanteView.jsx` (validación en `handleCreateSubmit` para `asunto` y `descripcion`). Tras modificarlo, ejecutar `npm run build` y probar en la pestaña **Nueva solicitud** dejando `Descripción` vacía o con espacios (CA-02 debe conservar el texto de `Asunto`).
2. **Validación en servidor (Express):** `server/routes/tickets.js` en `POST /api/tickets` (recorta espacios con `.trim()`, exige 1–120 en `asunto` y 1–2000 en `descripcion`, y devuelve HTTP `400` con mapa `campos`).
3. **Caso positivo y negativo en API (Postman / Newman):** en `postman/help-desk.postman_collection.json`, comparar `CA-02 · Rechaza asunto en blanco` (`400`) con `CA-01 · Crea solicitud con un número único` (`201`, número `HD-xxxx` y estado `abierto`).
4. **Comprobación de respaldo:** ejecutar `npm test` (35 pruebas contra PostgreSQL en esquema aislado) y verificar que `GET /api/health` responde `200`.
