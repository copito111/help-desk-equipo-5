import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../server/app.js';
import { pool, createPool, setPool } from '../server/db.js';
import { runMigrations } from '../server/migrate.js';
import { seedDatabase, DEMO_PASSWORD } from '../server/seed.js';
import { resetRateLimits } from '../server/middleware/rate-limit.js';

describe('Backend Sprint 2 - Help Desk con IA', () => {
  let server;
  let baseUrl;
  let adminPool;
  let testPool;
  const testSchema = `test_sprint2_${Date.now()}`;

  before(async () => {
    adminPool = pool;

    // 1. Crear esquema aislado usando el pool administrativo inicial
    await adminPool.query(`CREATE SCHEMA "${testSchema}"`);

    // 2. Crear pool específico para pruebas con search_path apuntando al esquema aislado
    testPool = createPool({
      options: `-c search_path="${testSchema}",public`,
    });
    setPool(testPool);

    // 3. Ejecutar migración idempotente en el esquema de prueba
    await runMigrations(testPool, testSchema);

    // 4. Sembrar usuarios de prueba en el esquema aislado
    await seedDatabase(testPool);

    // 5. Iniciar servidor Express en puerto efímero
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    if (testPool) {
      await testPool.end();
    }
    try {
      await adminPool.query(`DROP SCHEMA IF EXISTS "${testSchema}" CASCADE`);
    } catch (err) {
      console.warn('Error al limpiar esquema de prueba:', err.message);
    }
    await adminPool.end();
  });

  beforeEach(() => {
    resetRateLimits();
  });

  // Helper para extraer la cookie de sesión de una respuesta
  function extractSessionCookie(res) {
    const raw = res.headers.get('set-cookie');
    if (!raw) return null;
    const match = raw.match(/hd_session=([^;]+)/);
    return match ? `hd_session=${match[1]}` : null;
  }

  // Helper para autenticar y obtener cookie
  async function loginAs(email, password = DEMO_PASSWORD) {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    const cookie = extractSessionCookie(res);
    return { res, data, cookie };
  }

  describe('Salud del sistema y CORS / Origen', () => {
    it('GET /api/health retorna status ok y código 200 con cabecera Vary: Origin', async () => {
      const res = await fetch(`${baseUrl}/api/health`);
      assert.equal(res.status, 200);
      assert.equal(res.headers.get('vary'), 'Origin');
      const data = await res.json();
      assert.equal(data.status, 'ok');
      assert.ok(data.timestamp);
    });

    it('Sirve el frontend compilado (dist/index.html) en la raíz para compartir mismo origen en producción', async () => {
      const res = await fetch(`${baseUrl}/`);
      assert.equal(res.status, 200);
      const text = await res.text();
      assert.match(text, /<div id="root">/i);
    });

    it('Preserva errores JSON 404 para rutas bajo /api no existentes', async () => {
      const res = await fetch(`${baseUrl}/api/ruta-inexistente-test`);
      assert.equal(res.status, 404);
      const data = await res.json();
      assert.match(data.mensaje, /Ruta de API no encontrada/);
    });

    it('Rechaza mutación (POST) desde un origen de navegador no autorizado (403)', async () => {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://sitio-malicioso.com',
        },
        body: JSON.stringify({ email: 'solicitante@helpdesk.test', password: DEMO_PASSWORD }),
      });

      assert.equal(res.status, 403);
      const data = await res.json();
      assert.equal(data.mensaje, 'Origen de petición no permitido');
    });

    it('Permite mutación desde orígenes locales explícitos en desarrollo (ej. 5173)', async () => {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Origin: 'http://localhost:5173',
        },
        body: JSON.stringify({ email: 'solicitante@helpdesk.test', password: DEMO_PASSWORD }),
      });

      assert.equal(res.status, 200);
      assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    });

    it('Permite mutación cuando el cliente no envía cabecera Origin (clientes API locales / Postman / curl)', async () => {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'solicitante@helpdesk.test', password: DEMO_PASSWORD }),
      });
      assert.equal(res.status, 200);
    });
  });

  describe('Autenticación y Sesiones (HU-02)', () => {
    it('Rechaza login con campos vacíos (400 con mapa de campos)', async () => {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: '   ', password: '' }),
      });

      assert.equal(res.status, 400);
      const data = await res.json();
      assert.ok(data.campos.email);
      assert.ok(data.campos.password);
    });

    it('Rechaza credenciales incorrectas con 401 y mensaje genérico', async () => {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'solicitante@helpdesk.test', password: 'PasswordInvalido123!' }),
      });

      assert.equal(res.status, 401);
      const data = await res.json();
      assert.equal(data.mensaje, 'Credenciales incorrectas');
    });

    it('Inicia sesión correctamente con cuenta solicitante@helpdesk.test', async () => {
      const { res, data, cookie } = await loginAs('solicitante@helpdesk.test');

      assert.equal(res.status, 200);
      assert.ok(data.usuario);
      assert.equal(data.usuario.email, 'solicitante@helpdesk.test');
      assert.equal(data.usuario.rol, 'solicitante');
      assert.ok(cookie);

      // Verificar que GET /api/auth/me funciona con la cookie
      const meRes = await fetch(`${baseUrl}/api/auth/me`, {
        headers: { Cookie: cookie },
      });
      assert.equal(meRes.status, 200);
      const meData = await meRes.json();
      assert.equal(meData.usuario.email, 'solicitante@helpdesk.test');
    });

    it('GET /api/auth/me sin cookie retorna 401 no autorizado', async () => {
      const res = await fetch(`${baseUrl}/api/auth/me`);
      assert.equal(res.status, 401);
    });

    it('POST /api/auth/logout invalida la sesión y limpia la cookie sin maxAge', async () => {
      const { cookie } = await loginAs('solicitante@helpdesk.test');

      const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
        method: 'POST',
        headers: { Cookie: cookie },
      });
      assert.equal(logoutRes.status, 200);
      const setCookie = logoutRes.headers.get('set-cookie');
      assert.ok(setCookie);
      // La limpieza de cookie no debe incluir Max-Age positivo
      assert.ok(!setCookie.includes('Max-Age=86400'));

      // Con la misma cookie anterior, ya no debe autenticar
      const meRes = await fetch(`${baseUrl}/api/auth/me`, {
        headers: { Cookie: cookie },
      });
      assert.equal(meRes.status, 401);
    });

    it('Aplica limitador de tasa (rate limiting) ante intentos fallidos consecutivos', async () => {
      for (let i = 0; i < 5; i++) {
        await fetch(`${baseUrl}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'ataque@demo.com', password: 'mal' }),
        });
      }

      const resBloqueado = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'ataque@demo.com', password: 'mal' }),
      });

      assert.equal(resBloqueado.status, 429);
      const data = await resBloqueado.json();
      assert.match(data.mensaje, /Demasiados intentos fallidos/);
    });
  });

  describe('Gestión de Tickets y Permisos (HU-01, HU-03, HU-04, HU-05)', () => {
    let solicitanteCookie;
    let agenteCookie;
    let agente2Cookie;
    let ticketCreadoId;

    before(async () => {
      const sol = await loginAs('solicitante@helpdesk.test');
      solicitanteCookie = sol.cookie;

      const ag = await loginAs('agente@helpdesk.test');
      agenteCookie = ag.cookie;

      const ag2 = await loginAs('agente2@helpdesk.test');
      agente2Cookie = ag2.cookie;
    });

    it('HU-01: El rol agente NO puede crear tickets (403)', async () => {
      const res = await fetch(`${baseUrl}/api/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: agenteCookie,
        },
        body: JSON.stringify({
          asunto: 'Intento de creación por agente',
          descripcion: 'Descripción de prueba',
        }),
      });

      assert.equal(res.status, 403);
      const data = await res.json();
      assert.match(data.mensaje, /Solo el rol solicitante puede crear tickets/);
    });

    it('HU-01: Rechaza creación con asunto vacío o descripción mayor a 2000 chars (400)', async () => {
      const res = await fetch(`${baseUrl}/api/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: solicitanteCookie,
        },
        body: JSON.stringify({
          asunto: '   ',
          descripcion: 'x'.repeat(2001),
        }),
      });

      assert.equal(res.status, 400);
      const data = await res.json();
      assert.ok(data.campos.asunto);
      assert.ok(data.campos.descripcion);
    });

    it('HU-01: Solicitante crea ticket válido y recibe número HD y estado abierto', async () => {
      const res = await fetch(`${baseUrl}/api/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: solicitanteCookie,
        },
        body: JSON.stringify({
          asunto: 'Fallo con pantalla y teclado',
          descripcion: 'El monitor no enciende y el teclado no responde.',
        }),
      });

      assert.equal(res.status, 201);
      const data = await res.json();
      assert.ok(data.ticket);
      assert.equal(data.ticket.asunto, 'Fallo con pantalla y teclado');
      assert.equal(data.ticket.estado, 'abierto');
      assert.match(data.ticket.numero, /^HD-\d{4}$/);
      assert.equal(data.ticket.categoria, null);

      ticketCreadoId = data.ticket.id;
    });

    it('HU-03: Solicitante lista sus propios tickets y detalle incluye historial', async () => {
      const listRes = await fetch(`${baseUrl}/api/tickets`, {
        headers: { Cookie: solicitanteCookie },
      });
      assert.equal(listRes.status, 200);
      const listData = await listRes.json();
      assert.ok(Array.isArray(listData.tickets));
      assert.ok(listData.tickets.some((t) => t.id === ticketCreadoId));

      const detRes = await fetch(`${baseUrl}/api/tickets/${ticketCreadoId}`, {
        headers: { Cookie: solicitanteCookie },
      });
      assert.equal(detRes.status, 200);
      const detData = await detRes.json();
      assert.equal(detData.ticket.id, ticketCreadoId);
      assert.ok(Array.isArray(detData.eventos));
      assert.equal(detData.eventos[0].accion, 'creacion');
    });

    it('HU-03: Agente ve la cola general de tickets y puede filtrar por estado', async () => {
      const res = await fetch(`${baseUrl}/api/tickets?estado=abierto`, {
        headers: { Cookie: agenteCookie },
      });
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.ok(data.tickets.every((t) => t.estado === 'abierto'));
    });

    it('HU-04: Solicitante edita ticket abierto (asunto y descripción)', async () => {
      const res = await fetch(`${baseUrl}/api/tickets/${ticketCreadoId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: solicitanteCookie,
        },
        body: JSON.stringify({
          asunto: 'Fallo con pantalla y teclado - Actualizado',
          descripcion: 'Se probó en otro puerto y el monitor sigue sin encender.',
        }),
      });

      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.ticket.asunto, 'Fallo con pantalla y teclado - Actualizado');

      const detRes = await fetch(`${baseUrl}/api/tickets/${ticketCreadoId}`, {
        headers: { Cookie: solicitanteCookie },
      });
      const detData = await detRes.json();
      assert.ok(detData.eventos.some((e) => e.accion === 'edicion'));
    });

    it('HU-04: Solicitante cancela ticket abierto lógicamente (DELETE)', async () => {
      const createRes = await fetch(`${baseUrl}/api/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: solicitanteCookie,
        },
        body: JSON.stringify({
          asunto: 'Ticket para cancelar',
          descripcion: 'Este ticket será cancelado por el solicitante.',
        }),
      });
      const { ticket } = await createRes.json();

      const cancelRes = await fetch(`${baseUrl}/api/tickets/${ticket.id}`, {
        method: 'DELETE',
        headers: { Cookie: solicitanteCookie },
      });
      assert.equal(cancelRes.status, 200);
      const cancelData = await cancelRes.json();
      assert.equal(cancelData.ticket.estado, 'cancelado');

      const detRes = await fetch(`${baseUrl}/api/tickets/${ticket.id}`, {
        headers: { Cookie: solicitanteCookie },
      });
      assert.equal(detRes.status, 200);
      const detData = await detRes.json();
      assert.equal(detData.ticket.estado, 'cancelado');
      assert.ok(detData.eventos.some((e) => e.accion === 'cancelacion'));
    });

    it('HU-05: Concurrencia real - Solo uno de dos agentes simultáneos puede tomar el mismo ticket', async () => {
      const createRes = await fetch(`${baseUrl}/api/tickets`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Cookie: solicitanteCookie,
        },
        body: JSON.stringify({
          asunto: 'Ticket para prueba de carrera concurrente',
          descripcion: 'Dos agentes intentarán tomarlo en paralelo exacto.',
        }),
      });
      const { ticket } = await createRes.json();

      const [res1, res2] = await Promise.all([
        fetch(`${baseUrl}/api/tickets/${ticket.id}/tomar`, {
          method: 'POST',
          headers: { Cookie: agenteCookie },
        }),
        fetch(`${baseUrl}/api/tickets/${ticket.id}/tomar`, {
          method: 'POST',
          headers: { Cookie: agente2Cookie },
        }),
      ]);

      const statuses = [res1.status, res2.status].sort();
      assert.deepEqual(statuses, [200, 409]);
    });

    it('HU-03: Solicitante recibe 403 al intentar ver el ticket de otro usuario', async () => {
      await testPool.query(
        `INSERT INTO usuarios (nombre, email, password_hash, rol)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (email) DO NOTHING`,
        ['Otro Solicitante', 'otro@helpdesk.test', 'hash', 'solicitante']
      );
      const userRes = await testPool.query('SELECT id FROM usuarios WHERE email = $1', ['otro@helpdesk.test']);
      const otroId = userRes.rows[0].id;

      const ticketRes = await testPool.query(
        `INSERT INTO tickets (solicitante_id, asunto, descripcion, estado)
         VALUES ($1, 'Ticket ajeno', 'Descripcion ajena', 'abierto')
         RETURNING id`,
        [otroId]
      );
      const ticketAjenoId = ticketRes.rows[0].id;

      const res = await fetch(`${baseUrl}/api/tickets/${ticketAjenoId}`, {
        headers: { Cookie: solicitanteCookie },
      });
      assert.equal(res.status, 403);
      const data = await res.json();
      assert.match(data.mensaje, /No tiene permisos para consultar este ticket/);
    });

    it('Retorna 400 ante un ID no entero o negativo, y 404 ante ID inexistente', async () => {
      const resBad = await fetch(`${baseUrl}/api/tickets/abc`, {
        headers: { Cookie: solicitanteCookie },
      });
      assert.equal(resBad.status, 400);

      const resNotFound = await fetch(`${baseUrl}/api/tickets/999999`, {
        headers: { Cookie: solicitanteCookie },
      });
      assert.equal(resNotFound.status, 404);
    });

    it('HU-05: Agente toma ticket abierto (estado pasa a en_atencion)', async () => {
      const res = await fetch(`${baseUrl}/api/tickets/${ticketCreadoId}/tomar`, {
        method: 'POST',
        headers: { Cookie: agenteCookie },
      });

      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.ticket.estado, 'en_atencion');
      assert.ok(data.ticket.agente_id);

      const resConflicto = await fetch(`${baseUrl}/api/tickets/${ticketCreadoId}/tomar`, {
        method: 'POST',
        headers: { Cookie: agente2Cookie },
      });
      assert.equal(resConflicto.status, 409);
    });

    it('HU-04: Solicitante ya no puede editar ni cancelar un ticket en atención (409)', async () => {
      const editRes = await fetch(`${baseUrl}/api/tickets/${ticketCreadoId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: solicitanteCookie,
        },
        body: JSON.stringify({ asunto: 'Intento de edición tardía' }),
      });
      assert.equal(editRes.status, 409);

      const cancelRes = await fetch(`${baseUrl}/api/tickets/${ticketCreadoId}`, {
        method: 'DELETE',
        headers: { Cookie: solicitanteCookie },
      });
      assert.equal(cancelRes.status, 409);
    });

    it('HU-05: Un agente no asignado no puede resolver ni actualizar categoría (403)', async () => {
      const catRes = await fetch(`${baseUrl}/api/tickets/${ticketCreadoId}/categoria`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: agente2Cookie,
        },
        body: JSON.stringify({ categoria: 'hardware' }),
      });
      assert.equal(catRes.status, 403);

      const resRes = await fetch(`${baseUrl}/api/tickets/${ticketCreadoId}/resolver`, {
        method: 'POST',
        headers: { Cookie: agente2Cookie },
      });
      assert.equal(resRes.status, 403);
    });

    it('HU-05 & HU-06: Agente asignado actualiza categoría válida y resuelve ticket', async () => {
      const badCatRes = await fetch(`${baseUrl}/api/tickets/${ticketCreadoId}/categoria`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: agenteCookie,
        },
        body: JSON.stringify({ categoria: 'categoria_falsa' }),
      });
      assert.equal(badCatRes.status, 400);

      const goodCatRes = await fetch(`${baseUrl}/api/tickets/${ticketCreadoId}/categoria`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Cookie: agenteCookie,
        },
        body: JSON.stringify({ categoria: 'hardware' }),
      });
      assert.equal(goodCatRes.status, 200);
      const catData = await goodCatRes.json();
      assert.equal(catData.ticket.categoria, 'hardware');

      const resRes = await fetch(`${baseUrl}/api/tickets/${ticketCreadoId}/resolver`, {
        method: 'POST',
        headers: { Cookie: agenteCookie },
      });
      assert.equal(resRes.status, 200);
      const resData = await resRes.json();
      assert.equal(resData.ticket.estado, 'resuelto');
    });
  });

  describe('Sugerencia de Categoría con IA y Autorización (HU-06)', () => {
    let solicitanteCookie;
    let agente1Cookie;
    let agente2Cookie;
    let ticketAbiertoId;
    let ticketAtencionId;

    before(async () => {
      const sol = await loginAs('solicitante@helpdesk.test');
      solicitanteCookie = sol.cookie;

      const ag1 = await loginAs('agente@helpdesk.test');
      agente1Cookie = ag1.cookie;

      const ag2 = await loginAs('agente2@helpdesk.test');
      agente2Cookie = ag2.cookie;

      // 1. Crear un ticket que se queda en 'abierto'
      const resAbierto = await fetch(`${baseUrl}/api/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: solicitanteCookie },
        body: JSON.stringify({
          asunto: 'Corte de red en piso 2',
          descripcion: 'No hay conexión wifi ni ethernet.',
        }),
      });
      const dataAbierto = await resAbierto.json();
      ticketAbiertoId = dataAbierto.ticket.id;

      // 2. Crear un ticket y tomarlo con agente1 (queda en 'en_atencion')
      const resAtencion = await fetch(`${baseUrl}/api/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: solicitanteCookie },
        body: JSON.stringify({
          asunto: 'Fallo general de red y wifi',
          descripcion: 'Sin conexion a internet por cable ethernet ni por enlace inalambrico.',
        }),
      });
      const dataAtencion = await resAtencion.json();
      ticketAtencionId = dataAtencion.ticket.id;

      await fetch(`${baseUrl}/api/tickets/${ticketAtencionId}/tomar`, {
        method: 'POST',
        headers: { Cookie: agente1Cookie },
      });
    });

    it('Rechaza sugerencia con 409 si el ticket NO está en_atencion (ej. abierto)', async () => {
      const res = await fetch(`${baseUrl}/api/tickets/${ticketAbiertoId}/sugerencia`, {
        method: 'POST',
        headers: { Cookie: agente1Cookie },
      });

      assert.equal(res.status, 409);
      const data = await res.json();
      assert.match(data.mensaje, /en estado en atención/);
    });

    it('Rechaza sugerencia con 403 si el agente solicitante NO es el asignado', async () => {
      // ticketAtencionId está asignado a agente1, agente2 intenta pedir sugerencia
      const res = await fetch(`${baseUrl}/api/tickets/${ticketAtencionId}/sugerencia`, {
        method: 'POST',
        headers: { Cookie: agente2Cookie },
      });

      assert.equal(res.status, 403);
      const data = await res.json();
      assert.match(data.mensaje, /Solo el agente asignado a este ticket puede solicitar una sugerencia/);
    });

    it('Agente asignado obtiene sugerencia en_atencion sin modificar el ticket', async () => {
      const sugRes = await fetch(`${baseUrl}/api/tickets/${ticketAtencionId}/sugerencia`, {
        method: 'POST',
        headers: { Cookie: agente1Cookie },
      });

      assert.equal(sugRes.status, 200);
      const sugData = await sugRes.json();
      assert.equal(sugData.categoria, 'red');
      assert.equal(sugData.origen, 'local');

      // Verificar que el ticket sigue sin categoría persistida
      const detRes = await fetch(`${baseUrl}/api/tickets/${ticketAtencionId}`, {
        headers: { Cookie: agente1Cookie },
      });
      const detData = await detRes.json();
      assert.equal(detData.ticket.categoria, null);
    });

    it('Heurística local con límites de palabra evita falsos positivos con subcadenas (pared, equipo, etc.)', async () => {
      const { classifyLocally } = await import('../server/services/ai-suggestion.js');

      // 'pared' no debe coincidir con 'red', 'equipo' no debe coincidir con 'ip'
      const resultadoSubcadena = classifyLocally('Pintura en la pared del equipo de trabajo');
      assert.equal(resultadoSubcadena, null);
    });

    it('Heurística local devuelve null ante texto sin señales concluyentes', async () => {
      const { classifyLocally } = await import('../server/services/ai-suggestion.js');
      const resultadoSinSenales = classifyLocally('Consulta general sobre horarios de atención');
      assert.equal(resultadoSinSenales, null);
    });

    it('Heurística local devuelve null ante señales claras de múltiples categorías (conflicto/ambigüedad)', async () => {
      const { classifyLocally } = await import('../server/services/ai-suggestion.js');
      // Hardware + Red simultáneas
      const resultadoMultiple = classifyLocally('El monitor no enciende y además se cayó la conexión wifi de internet');
      assert.equal(resultadoMultiple, null);
    });

    it('Heurística local clasifica correctamente cuando hay señal unívoca de hardware, red o acceso', async () => {
      const { classifyLocally } = await import('../server/services/ai-suggestion.js');
      assert.equal(classifyLocally('Problema con el teclado y mouse del computador'), 'hardware');
      assert.equal(classifyLocally('Corte de enlace de internet y conexion ethernet'), 'red');
      assert.equal(classifyLocally('Olvido de contraseña y bloqueo de usuario para el login'), 'acceso');
    });

    it('Proveedor Gemini: usa encabezado x-goog-api-key, dominio fijo, maneja abstención ninguna y sanitiza errores', async () => {
      const { suggestCategory } = await import('../server/services/ai-suggestion.js');

      const prevProvider = process.env.AI_PROVIDER;
      const prevKey = process.env.GEMINI_API_KEY;

      process.env.AI_PROVIDER = 'gemini';
      process.env.GEMINI_API_KEY = 'test-gemini-key';

      let capturedUrl = '';
      let capturedHeaders = {};

      // Simular respuesta con abstención ("ninguna")
      const mockFetchAbstencion = async (url, options) => {
        capturedUrl = url;
        capturedHeaders = options.headers;
        return {
          ok: true,
          json: async () => ({
            candidates: [{ content: { parts: [{ text: 'ninguna' }] } }],
          }),
        };
      };

      const resAbstencion = await suggestCategory(
        { asunto: 'Duda ambigua', descripcion: 'Texto variado' },
        { fetchFn: mockFetchAbstencion }
      );

      // Verificaciones de protocolo
      assert.ok(capturedUrl.startsWith('https://generativelanguage.googleapis.com/v1beta/models/'));
      assert.equal(capturedHeaders['x-goog-api-key'], 'test-gemini-key');
      assert.equal(resAbstencion.categoria, null);
      assert.equal(resAbstencion.origen, 'gemini');

      // Simular error de transporte o timeout y verificar que no expone detalles técnicos
      const mockFetchFallo = async () => {
        throw new Error('ECONNREFUSED connect to 142.250.190.42:443');
      };

      const resFallo = await suggestCategory(
        { asunto: 'Asunto', descripcion: 'Desc' },
        { fetchFn: mockFetchFallo }
      );
      assert.equal(resFallo.categoria, null);
      assert.equal(resFallo.origen, 'gemini');
      // No debe contener la IP ni el error de transporte
      assert.ok(!resFallo.detalle.includes('ECONNREFUSED'));
      assert.ok(!resFallo.detalle.includes('142.250'));
      assert.match(resFallo.detalle, /Selección manual disponible/);

      // Restaurar entorno
      process.env.AI_PROVIDER = prevProvider;
      if (prevKey) process.env.GEMINI_API_KEY = prevKey;
      else delete process.env.GEMINI_API_KEY;
    });
  });

  describe('Seguridad del Seed y Restricciones', () => {
    it('El sembrado lanza error si NODE_ENV es production', async () => {
      const prevEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';

      await assert.rejects(
        async () => {
          await seedDatabase(testPool);
        },
        {
          message: /estrictamente bloqueado en entorno de producción/,
        }
      );

      process.env.NODE_ENV = prevEnv;
    });
  });
});
