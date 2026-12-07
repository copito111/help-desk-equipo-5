import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { createApp } from '../server/app.js';
import { pool, createPool, setPool } from '../server/shared/db/pool.js';
import { runMigrations } from '../server/shared/db/migrate.js';
import { seedDatabase, DEMO_PASSWORD } from '../server/shared/db/seed.js';
import { resetRateLimits } from '../server/domains/auth/auth.rate-limit.js';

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
      const { classifyLocally } = await import('../server/domains/ai/ai.service.js');

      // 'pared' no debe coincidir con 'red', 'equipo' no debe coincidir con 'ip'
      const resultadoSubcadena = classifyLocally('Pintura en la pared del equipo de trabajo');
      assert.equal(resultadoSubcadena, null);
    });

    it('Heurística local devuelve null ante texto sin señales concluyentes', async () => {
      const { classifyLocally } = await import('../server/domains/ai/ai.service.js');
      const resultadoSinSenales = classifyLocally('Consulta general sobre horarios de atención');
      assert.equal(resultadoSinSenales, null);
    });

    it('Heurística local devuelve null ante señales claras de múltiples categorías (conflicto/ambigüedad)', async () => {
      const { classifyLocally } = await import('../server/domains/ai/ai.service.js');
      // Hardware + Red simultáneas
      const resultadoMultiple = classifyLocally('El monitor no enciende y además se cayó la conexión wifi de internet');
      assert.equal(resultadoMultiple, null);
    });

    it('Heurística local clasifica correctamente cuando hay señal unívoca de hardware, red o acceso', async () => {
      const { classifyLocally } = await import('../server/domains/ai/ai.service.js');
      assert.equal(classifyLocally('Problema con el teclado y mouse del computador'), 'hardware');
      assert.equal(classifyLocally('Corte de enlace de internet y conexion ethernet'), 'red');
      assert.equal(classifyLocally('Olvido de contraseña y bloqueo de usuario para el login'), 'acceso');
    });

    it('Proveedor Gemini: usa encabezado x-goog-api-key, dominio fijo, maneja abstención ninguna y sanitiza errores', async () => {
      const { suggestCategory } = await import('../server/domains/ai/ai.service.js');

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

  describe('Configuración de IA y API Key de Gemini desde interfaz', () => {
    let solicitanteCookie;
    let agenteCookie;
    let previousConfigSecret;

    before(async () => {
      previousConfigSecret = process.env.AI_CONFIG_SECRET;
      process.env.AI_CONFIG_SECRET = randomBytes(32).toString('hex');
      const sol = await loginAs('solicitante@helpdesk.test');
      solicitanteCookie = sol.cookie;

      const ag = await loginAs('agente@helpdesk.test');
      agenteCookie = ag.cookie;
    });

    after(async () => {
      if (previousConfigSecret === undefined) delete process.env.AI_CONFIG_SECRET;
      else process.env.AI_CONFIG_SECRET = previousConfigSecret;
      await testPool.query('DELETE FROM configuracion_ia');
    });

    it('Requiere sesión autenticada para consultar GET /api/ai/config (401)', async () => {
      const res = await fetch(`${baseUrl}/api/ai/config`);
      assert.equal(res.status, 401);
    });

    it('Rechaza PUT /api/ai/config cuando el rol es solicitante (403)', async () => {
      const res = await fetch(`${baseUrl}/api/ai/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Cookie: solicitanteCookie },
        body: JSON.stringify({ provider: 'gemini', apiKey: 'AIzaTestSecretKey123456' }),
      });
      assert.equal(res.status, 403);
    });

    it('Rechaza activar Gemini sin API Key configurada (400)', async () => {
      const prevKey = process.env.GEMINI_API_KEY;
      delete process.env.GEMINI_API_KEY;

      const res = await fetch(`${baseUrl}/api/ai/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Cookie: agenteCookie },
        body: JSON.stringify({ provider: 'gemini', model: 'gemini-2.5-flash' }),
      });

      assert.equal(res.status, 400);
      const data = await res.json();
      assert.ok(data.campos?.apiKey);

      if (prevKey) process.env.GEMINI_API_KEY = prevKey;
    });

    it('Rechaza guardar una clave sin el secreto dedicado del servidor', async () => {
      const secret = process.env.AI_CONFIG_SECRET;
      delete process.env.AI_CONFIG_SECRET;
      try {
        const res = await fetch(`${baseUrl}/api/ai/config`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Cookie: agenteCookie },
          body: JSON.stringify({ provider: 'gemini', apiKey: 'ClaveFicticiaDePrueba123' }),
        });
        assert.equal(res.status, 400);
        assert.match((await res.json()).campos.apiKey, /AI_CONFIG_SECRET/);
      } finally {
        process.env.AI_CONFIG_SECRET = secret;
      }
    });

    it('Agente guarda API Key de Gemini cifrada en BD, devuelve solo clave enmascarada y permite eliminarla', async () => {
      const rawKey = 'AIzaSyTestFakeKeyForUnitTest9876';
      const putRes = await fetch(`${baseUrl}/api/ai/config`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Cookie: agenteCookie },
        body: JSON.stringify({
          provider: 'gemini',
          model: 'gemini-2.5-flash',
          apiKey: rawKey,
        }),
      });

      assert.equal(putRes.status, 200);
      const putData = await putRes.json();
      assert.equal(putData.config.provider, 'gemini');
      assert.equal(putData.config.model, 'gemini-2.5-flash');
      assert.equal(putData.config.hasApiKey, true);
      assert.equal(putData.config.keySource, 'database');
      assert.equal(putData.config.apiKeyMasked, 'AIza••••9876');
      assert.ok(!JSON.stringify(putData).includes(rawKey));

      // Verificar que solicitante tampoco ve la clave en texto plano al consultar estado
      const getRes = await fetch(`${baseUrl}/api/ai/config`, {
        headers: { Cookie: solicitanteCookie },
      });
      assert.equal(getRes.status, 200);
      const getData = await getRes.json();
      assert.equal(getData.config.provider, 'gemini');
      assert.ok(!JSON.stringify(getData).includes(rawKey));

      const secret = process.env.AI_CONFIG_SECRET;
      const envKey = process.env.GEMINI_API_KEY;
      process.env.AI_CONFIG_SECRET = randomBytes(32).toString('hex');
      delete process.env.GEMINI_API_KEY;
      try {
        const afterRotation = await fetch(`${baseUrl}/api/ai/config`, {
          headers: { Cookie: agenteCookie },
        });
        const { config } = await afterRotation.json();
        assert.equal(config.storedKeyUnavailable, true);
        assert.equal(config.hasApiKey, false);
        assert.equal(config.apiKeyMasked, null);
      } finally {
        process.env.AI_CONFIG_SECRET = secret;
        if (envKey !== undefined) process.env.GEMINI_API_KEY = envKey;
      }

      // Eliminar la clave y revertir a local
      const delRes = await fetch(`${baseUrl}/api/ai/config/key`, {
        method: 'DELETE',
        headers: { Cookie: agenteCookie },
      });
      assert.equal(delRes.status, 200);
      const delData = await delRes.json();
      assert.equal(delData.config.provider, 'local');
      assert.equal(delData.config.hasApiKey, false);
      assert.equal(delData.config.apiKeyMasked, null);
    });

    it('verifyGeminiConnection sanitiza errores HTTP y de red sin filtrar la clave', async () => {
      const { verifyGeminiConnection } = await import('../server/domains/ai/ai.gemini-provider.js');

      const okRes = await verifyGeminiConnection(
        { apiKey: 'AIzaFakeKey123456', model: 'gemini-2.5-flash' },
        { fetchFn: async () => ({ ok: true, status: 200 }) }
      );
      assert.equal(okRes.ok, true);

      const errRes = await verifyGeminiConnection(
        { apiKey: 'AIzaFakeKey123456', model: 'gemini-2.5-flash' },
        { fetchFn: async () => ({ ok: false, status: 401 }) }
      );
      assert.equal(errRes.ok, false);
      assert.ok(!errRes.detalle.includes('AIzaFakeKey123456'));

      const freeTierBlockedRes = await verifyGeminiConnection(
        { apiKey: 'AQ.FakeKey123456', model: 'gemini-2.5-flash' },
        {
          fetchFn: async () => ({
            ok: false,
            status: 403,
            json: async () => ({
              error: {
                code: 403,
                message: 'The Gemini API free tier is not available for this project.',
                status: 'PERMISSION_DENIED',
              },
            }),
          }),
        }
      );
      assert.equal(freeTierBlockedRes.ok, false);
      assert.match(freeTierBlockedRes.detalle, /nivel gratuito de Gemini API no está disponible/);
      assert.ok(!freeTierBlockedRes.detalle.includes('AQ.FakeKey123456'));
    });

    it('listGeminiModels filtra por generateContent, quita prefijo models/ y POST /api/ai/config/models valida clave y rol', async () => {
      const { listGeminiModels } = await import('../server/domains/ai/ai.gemini-provider.js');

      const mockFetchModels = async (url, opts) => {
        assert.equal(url, 'https://generativelanguage.googleapis.com/v1beta/models?pageSize=100');
        assert.equal(opts.headers['x-goog-api-key'], 'AIzaFakeListKey123');
        return {
          ok: true,
          status: 200,
          json: async () => ({
            models: [
              {
                name: 'models/gemini-2.5-flash',
                displayName: 'Gemini 2.5 Flash',
                supportedGenerationMethods: ['generateContent', 'countTokens'],
              },
              {
                name: 'models/gemini-2.5-pro',
                displayName: 'Gemini 2.5 Pro',
                supportedGenerationMethods: ['generateContent'],
              },
              {
                name: 'models/gemini-2.5-flash-image',
                displayName: 'Gemini 2.5 Flash Image',
                supportedGenerationMethods: ['generateContent'],
              },
              {
                name: 'models/embedding-001',
                displayName: 'Embedding',
                supportedGenerationMethods: ['embedContent'],
              },
            ],
          }),
        };
      };

      const freeRes = await listGeminiModels(
        { apiKey: 'AIzaFakeListKey123', freeTierOnly: true },
        { fetchFn: mockFetchModels }
      );
      assert.equal(freeRes.ok, true);
      assert.equal(freeRes.models.length, 1);
      assert.equal(freeRes.models[0].id, 'gemini-2.5-flash');

      const allRes = await listGeminiModels(
        { apiKey: 'AIzaFakeListKey123', freeTierOnly: false },
        { fetchFn: mockFetchModels }
      );
      assert.equal(allRes.ok, true);
      assert.equal(allRes.models.length, 3);

      // Solicitante recibe 403 en POST /api/ai/config/models
      const forbiddenRes = await fetch(`${baseUrl}/api/ai/config/models`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: solicitanteCookie },
        body: JSON.stringify({ apiKey: 'AIzaFakeListKey123' }),
      });
      assert.equal(forbiddenRes.status, 403);

      // Agente sin clave recibe 400
      const prevKey = process.env.GEMINI_API_KEY;
      delete process.env.GEMINI_API_KEY;
      const missingRes = await fetch(`${baseUrl}/api/ai/config/models`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: agenteCookie },
        body: JSON.stringify({}),
      });
      assert.equal(missingRes.status, 400);
      if (prevKey) process.env.GEMINI_API_KEY = prevKey;
    });

    it('El asistente requiere uso explícito de Gemini y limita el contexto externo a estado y categoría', async () => {
      const { askTicketAssistant } = await import('../server/domains/ai/ai.assistant.js');
      const sent = [];
      const options = {
        runtime: { provider: 'gemini', apiKey: 'clave-ficticia', model: 'gemini-2.5-flash' },
        fetchFn: async (_url, request) => {
          sent.push(JSON.parse(request.body).contents[0].parts[0].text);
          return { ok: true, json: async () => ({ candidates: [{ content: { parts: [{ text: 'Respuesta de prueba' }] } }] }) };
        },
      };
      const input = {
        message: 'Ayuda con el flujo',
        usuario: { rol: 'agente', nombre: 'NombreFicticioQA' },
        context: {
          activeView: 'VistaFicticiaQA', queueSummary: 'ColaFicticiaQA',
          ticket: { numero: 'HD-TEST-987', asunto: 'AsuntoFicticioQA', descripcion: 'DetalleFicticioQA', estado: 'abierto', categoria: 'red' },
        },
      };
      assert.equal((await askTicketAssistant(input, options)).origin, 'local');
      assert.equal(sent.length, 0);

      await askTicketAssistant({ ...input, useGemini: true }, options);
      await askTicketAssistant({ ...input, useGemini: true, includeTicketContext: true }, options);
      assert.equal(sent.length, 2);
      assert.match(sent[0], /Ayuda con el flujo/);
      assert.doesNotMatch(sent[0], /Estado del ticket:|Categoría del ticket:/);
      assert.match(sent[1], /Estado del ticket: abierto/);
      assert.match(sent[1], /Categoría del ticket: red/);
      for (const prompt of sent) {
        assert.doesNotMatch(prompt, /HD-TEST-987|AsuntoFicticioQA|DetalleFicticioQA|NombreFicticioQA|VistaFicticiaQA|ColaFicticiaQA/);
      }
    });

    it('POST /api/ai/assistant requiere sesión (401), valida mensaje (400) y responde en contexto para ambos roles', async () => {
      const unauthRes = await fetch(`${baseUrl}/api/ai/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'Hola' }),
      });
      assert.equal(unauthRes.status, 401);

      const emptyRes = await fetch(`${baseUrl}/api/ai/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: solicitanteCookie },
        body: JSON.stringify({ message: '   ' }),
      });
      assert.equal(emptyRes.status, 400);

      const solRes = await fetch(`${baseUrl}/api/ai/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: solicitanteCookie },
        body: JSON.stringify({
          message: 'Explícame el flujo de estados',
          context: { rol: 'solicitante', activeView: 'mis_tickets' },
        }),
      });
      assert.equal(solRes.status, 200);
      const solData = await solRes.json();
      assert.equal(solData.origin, 'local');
      assert.match(solData.reply, /abierto/i);
      assert.ok(Array.isArray(solData.suggestions));

      const agRes = await fetch(`${baseUrl}/api/ai/assistant`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: agenteCookie },
        body: JSON.stringify({
          message: 'Pasos de diagnóstico para este ticket',
          context: {
            rol: 'agente',
            ticket: {
              numero: 'HD-0001',
              asunto: 'Corte de enlace wifi',
              descripcion: 'Sin conexion ethernet ni red inalambrica en sala 2',
              estado: 'en_atencion',
            },
          },
        }),
      });
      assert.equal(agRes.status, 200);
      const agData = await agRes.json();
      assert.match(agData.reply, /HD-0001/);
      assert.match(agData.reply, /red/i);
    });
  });

  describe('Base de datos PostgreSQL: integridad, índices, trigger y vistas (Sprint 2)', () => {
    it('runMigrations es idempotente al ejecutarse nuevamente sobre el mismo esquema', async () => {
      await assert.doesNotReject(async () => {
        await runMigrations(testPool, testSchema);
      });
    });

    it('Restricciones CHECK bloquean datos inconsistentes en tickets y eventos_ticket', async () => {
      const userRes = await testPool.query(
        `SELECT id FROM usuarios WHERE email = 'solicitante@helpdesk.test'`
      );
      const solId = userRes.rows[0].id;

      await assert.rejects(
        () =>
          testPool.query(
            `INSERT INTO tickets (solicitante_id, asunto, descripcion, estado)
             VALUES ($1, '   ', 'Descripción válida', 'abierto')`,
            [solId]
          ),
        { code: '23514' }
      );

      await assert.rejects(
        () =>
          testPool.query(
            `INSERT INTO tickets (solicitante_id, agente_id, asunto, descripcion, estado)
             VALUES ($1, NULL, 'Ticket sin agente', 'No debería permitirse en atención', 'en_atencion')`,
            [solId]
          ),
        { code: '23514' }
      );

      const ticketRes = await testPool.query(
        `SELECT id FROM tickets ORDER BY id ASC LIMIT 1`
      );
      await assert.rejects(
        () =>
          testPool.query(
            `INSERT INTO eventos_ticket (ticket_id, actor_id, accion, detalle)
             VALUES ($1, $2, 'accion_no_permitida', 'Prueba de catálogo')`,
            [ticketRes.rows[0].id, solId]
          ),
        { code: '23514' }
      );
    });

    it('fn_ticket_numero formatea HD-XXXX sin truncar IDs de 5+ dígitos y trg_tickets_actualizado_en actualiza la marca temporal', async () => {
      const numRes = await testPool.query(
        `SELECT fn_ticket_numero(7) AS corto, fn_ticket_numero(10000) AS largo`
      );
      assert.equal(numRes.rows[0].corto, 'HD-0007');
      assert.equal(numRes.rows[0].largo, 'HD-10000');

      const userRes = await testPool.query(
        `SELECT id FROM usuarios WHERE email = 'solicitante@helpdesk.test'`
      );
      const created = await testPool.query(
        `INSERT INTO tickets (solicitante_id, asunto, descripcion, estado, creado_en, actualizado_en)
         VALUES ($1, 'Prueba trigger', 'Verificación de marca temporal', 'abierto', NOW() - INTERVAL '5 minutes', NOW() - INTERVAL '5 minutes')
         RETURNING id, actualizado_en`,
        [userRes.rows[0].id]
      );
      const beforeTs = new Date(created.rows[0].actualizado_en).getTime();

      const updated = await testPool.query(
        `UPDATE tickets SET asunto = 'Prueba trigger actualizada' WHERE id = $1 RETURNING actualizado_en`,
        [created.rows[0].id]
      );
      const afterTs = new Date(updated.rows[0].actualizado_en).getTime();
      assert.ok(afterTs > beforeTs);
    });

    it('Vistas SQL operativas funcionan y el 100% de las llaves foráneas tiene índice', async () => {
      const detalleRes = await testPool.query(`SELECT numero, total_eventos FROM vw_tickets_detalle LIMIT 5`);
      assert.ok(detalleRes.rows.length > 0);
      assert.match(detalleRes.rows[0].numero, /^HD-\d{4,}$/);

      const resumenRes = await testPool.query(`SELECT estado, total_tickets FROM vw_resumen_cola`);
      assert.ok(resumenRes.rows.length > 0);

      const historialRes = await testPool.query(`SELECT numero_ticket, accion FROM vw_historial_tickets LIMIT 5`);
      assert.ok(historialRes.rows.length > 0);

      const unindexedFkRes = await testPool.query(`
        SELECT conrelid::regclass AS tabla, a.attname AS columna
        FROM pg_constraint c
        JOIN pg_attribute a ON a.attrelid = c.conrelid AND a.attnum = ANY(c.conkey)
        WHERE c.contype = 'f'
          AND c.connamespace = current_schema()::regnamespace
          AND NOT EXISTS (
            SELECT 1 FROM pg_index i
            WHERE i.indrelid = c.conrelid AND a.attnum = ANY(i.indkey)
          )
      `);
      assert.equal(unindexedFkRes.rows.length, 0);
    });
  });

  describe('Registro público de cuenta (POST /api/auth/register)', () => {
    beforeEach(() => {
      resetRateLimits();
    });

    it('Rechaza datos inválidos con 400 y mapa detallado de campos', async () => {
      const res = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: 'Carlos 123',
          email: 'correo malo',
          password: 'debil',
          confirmPassword: 'otra',
        }),
      });
      assert.equal(res.status, 400);
      const data = await res.json();
      assert.ok(data.campos?.nombre);
      assert.ok(data.campos?.email);
      assert.ok(data.campos?.password);
      assert.ok(data.campos?.confirmPassword);
    });

    it('Crea cuenta de solicitante (ignora rol agente), establece cookie httpOnly y permite operar', async () => {
      const res = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: '  Laura Gómez Pérez  ',
          email: 'Laura.Nueva@HelpDesk.Test',
          password: 'ClaveSegura1!',
          confirmPassword: 'ClaveSegura1!',
          rol: 'agente', // Intento de escalada de privilegios: debe ignorarse
        }),
      });
      assert.equal(res.status, 201);
      const setCookie = res.headers.get('set-cookie') || '';
      assert.match(setCookie, /hd_session=/);
      assert.match(setCookie, /HttpOnly/i);

      const data = await res.json();
      assert.equal(data.usuario.nombre, 'Laura Gómez Pérez');
      assert.equal(data.usuario.email, 'laura.nueva@helpdesk.test');
      assert.equal(data.usuario.rol, 'solicitante');

      const cookie = setCookie.split(';')[0];
      const meRes = await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie } });
      assert.equal(meRes.status, 200);
      const meData = await meRes.json();
      assert.equal(meData.usuario.email, 'laura.nueva@helpdesk.test');

      // La cuenta recién registrada puede crear su propio ticket inmediatamente
      const ticketRes = await fetch(`${baseUrl}/api/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Cookie: cookie },
        body: JSON.stringify({
          asunto: 'Solicitud desde cuenta recién creada',
          descripcion: 'Verificación de flujo completo tras auto-registro.',
        }),
      });
      assert.equal(ticketRes.status, 201);
    });

    it('Rechaza correo duplicado con 409 Conflict y permite login con la cuenta registrada', async () => {
      const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: 'Laura Duplicada',
          email: 'laura.nueva@helpdesk.test',
          password: 'ClaveSegura1!',
          confirmPassword: 'ClaveSegura1!',
        }),
      });
      assert.equal(dupRes.status, 409);
      const dupData = await dupRes.json();
      assert.ok(dupData.campos?.email);

      const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'laura.nueva@helpdesk.test',
          password: 'ClaveSegura1!',
        }),
      });
      assert.equal(loginRes.status, 200);
      const loginData = await loginRes.json();
      assert.equal(loginData.usuario.rol, 'solicitante');
    });

    it('Aplica rate limiting de registro (429 tras 10 intentos desde la misma IP)', async () => {
      for (let i = 0; i < 10; i++) {
        await fetch(`${baseUrl}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            nombre: 'Prueba Limite',
            email: 'solicitante@helpdesk.test',
            password: 'ClaveSegura1!',
            confirmPassword: 'ClaveSegura1!',
          }),
        });
      }

      const blocked = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nombre: 'Prueba Bloqueada',
          email: 'bloqueada@helpdesk.test',
          password: 'ClaveSegura1!',
          confirmPassword: 'ClaveSegura1!',
        }),
      });
      assert.equal(blocked.status, 429);
    });
  });

  describe('Compatibilidad Serverless Vercel (CORS mismo origen y adaptador api/index.js)', () => {
    it('En entorno VERCEL=1 permite mutaciones del mismo origen HTTPS y rechaza orígenes externos (403)', async () => {
      const prevVercel = process.env.VERCEL;
      const prevVercelUrl = process.env.VERCEL_URL;
      const prevNodeEnv = process.env.NODE_ENV;
      process.env.VERCEL = '1';
      process.env.VERCEL_URL = 'help-desk-equipo-5.vercel.app';
      process.env.NODE_ENV = 'production';
      try {
        const sameOriginRes = await fetch(`${baseUrl}/api/auth/logout`, {
          method: 'POST',
          headers: { Origin: 'https://help-desk-equipo-5.vercel.app' },
        });
        assert.equal(sameOriginRes.status, 200);

        const foreignRes = await fetch(`${baseUrl}/api/auth/logout`, {
          method: 'POST',
          headers: { Origin: 'https://sitio-externo-no-autorizado.example' },
        });
        assert.equal(foreignRes.status, 403);
      } finally {
        if (prevVercel === undefined) delete process.env.VERCEL;
        else process.env.VERCEL = prevVercel;
        if (prevVercelUrl === undefined) delete process.env.VERCEL_URL;
        else process.env.VERCEL_URL = prevVercelUrl;
        if (prevNodeEnv === undefined) delete process.env.NODE_ENV;
        else process.env.NODE_ENV = prevNodeEnv;
      }
    });

    it('El módulo api/index.js exporta un handler válido y responde 503 claro si falta configuración de BD', async () => {
      const { default: vercelHandler } = await import('../api/index.js');
      assert.equal(typeof vercelHandler, 'function');

      const prevUrl = process.env.DATABASE_URL;
      const prevPgUrl = process.env.POSTGRES_URL;
      const prevHost = process.env.PGHOST;
      delete process.env.DATABASE_URL;
      delete process.env.POSTGRES_URL;
      delete process.env.PGHOST;

      let statusCode = 0;
      let payload = null;
      const mockRes = {
        status(code) {
          statusCode = code;
          return this;
        },
        json(body) {
          payload = body;
          return this;
        },
      };

      try {
        await vercelHandler({ method: 'GET', url: '/api/health', headers: {} }, mockRes);
        assert.equal(statusCode, 503);
        assert.match(payload?.mensaje || '', /DATABASE_URL/i);
      } finally {
        if (prevUrl !== undefined) process.env.DATABASE_URL = prevUrl;
        if (prevPgUrl !== undefined) process.env.POSTGRES_URL = prevPgUrl;
        if (prevHost !== undefined) process.env.PGHOST = prevHost;
      }
    });
  });
});
