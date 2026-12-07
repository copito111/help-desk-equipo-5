import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateLoginEmail,
  validateLoginPassword,
  validateLoginCredentials,
} from '../client/src/domains/auth/auth.validation.js';
import { validateTicketFields } from '../client/src/domains/tickets/ticket.validation.js';

describe('Validaciones de acceso (Login) y formularios (HU-01, HU-02, HU-14)', () => {
  it('Rechaza correo vacío o compuesto solo por espacios', () => {
    const empty = validateLoginEmail('');
    assert.equal(empty.isValid, false);
    assert.match(empty.error, /obligatorio/i);

    const spaces = validateLoginEmail('     ');
    assert.equal(spaces.isValid, false);
  });

  it('Rechaza correo con espacios internos, bordes o caracteres inválidos', () => {
    assert.equal(validateLoginEmail(' usuario@helpdesk.test').isValid, false);
    assert.equal(validateLoginEmail('usu ario@helpdesk.test').isValid, false);
    const badChars = validateLoginEmail('usuario<script>@helpdesk.test');
    assert.equal(badChars.isValid, false);
    assert.match(badChars.error, /solo admite/i);
    assert.equal(validateLoginEmail('usuario..doble@helpdesk.test').isValid, false);
  });

  it('Valida rango de caracteres del correo (mínimo 6, máximo 255)', () => {
    assert.equal(validateLoginEmail('a@b.c').isValid, false);
    const tooLong = `${'a'.repeat(250)}@helpdesk.test`;
    assert.equal(validateLoginEmail(tooLong).isValid, false);
  });

  it('Acepta correos válidos y normaliza a minúsculas', () => {
    const res = validateLoginEmail('Solicitante@HelpDesk.Test');
    assert.equal(res.isValid, true);
    assert.equal(res.cleanValue, 'solicitante@helpdesk.test');
    assert.ok(res.rules.every((r) => r.passed));
  });

  it('Rechaza contraseña vacía, con espacios, fuera de rango o sin composición requerida', () => {
    assert.equal(validateLoginPassword('').isValid, false);
    assert.equal(validateLoginPassword('        ').isValid, false);
    assert.equal(validateLoginPassword('Demo Pass1!').isValid, false);
    assert.equal(validateLoginPassword('Ab1!').isValid, false);
    assert.equal(validateLoginPassword('demopass123!').isValid, false);
    assert.equal(validateLoginPassword('DEMOPASS123!').isValid, false);
    assert.equal(validateLoginPassword('DemoPass!!!').isValid, false);
    assert.equal(validateLoginPassword('DemoPass123').isValid, false);
    assert.equal(validateLoginPassword(`Aa1!${'x'.repeat(130)}`).isValid, false);
  });

  it('Acepta contraseña robusta válida (incluye DemoPass123!) y calcula fuerza fuerte', () => {
    const res = validateLoginPassword('DemoPass123!');
    assert.equal(res.isValid, true);
    assert.equal(res.strength, 'fuerte');
    assert.ok(res.rules.every((r) => r.passed));
  });

  it('validateLoginCredentials consolida errores por campo y retorna cleanEmail', () => {
    const invalid = validateLoginCredentials({ email: 'malo', password: '123' });
    assert.equal(invalid.isValid, false);
    assert.ok(invalid.errors.email);
    assert.ok(invalid.errors.password);

    const valid = validateLoginCredentials({
      email: 'Agente@HelpDesk.Test',
      password: 'DemoPass123!',
    });
    assert.equal(valid.isValid, true);
    assert.equal(valid.cleanEmail, 'agente@helpdesk.test');
  });

  it('validateTicketFields rechaza vacíos, excesos y caracteres de control', () => {
    const empty = validateTicketFields({ asunto: '   ', descripcion: 'Texto válido' });
    assert.equal(empty.isValid, false);
    assert.ok(empty.errors.asunto);
    assert.equal(empty.errors.descripcion, undefined);

    const ctrl = validateTicketFields({ asunto: 'Fallo\u0007red', descripcion: 'Detalle' });
    assert.equal(ctrl.isValid, false);
    assert.ok(ctrl.errors.asunto);

    const ok = validateTicketFields({ asunto: '  Fallo Wi-Fi  ', descripcion: '  Sin conexión  ' });
    assert.equal(ok.isValid, true);
    assert.equal(ok.asunto, 'Fallo Wi-Fi');
    assert.equal(ok.descripcion, 'Sin conexión');
  });
});
