import { ValidationError } from '../../shared/http/errors.js';

export const NOMBRE_MIN_LENGTH = 3;
export const NOMBRE_MAX_LENGTH = 120;
export const EMAIL_MIN_LENGTH = 6;
export const EMAIL_MAX_LENGTH = 255;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;
const WHITESPACE_REGEX = /\s/;
const MULTI_SPACE_REGEX = /\s{2,}/;
const ALLOWED_NAME_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü][A-Za-zÁÉÍÓÚáéíóúÑñÜü .'-]{1,118}[A-Za-zÁÉÍÓÚáéíóúÑñÜü.]$/;
const ALLOWED_EMAIL_CHARS_REGEX = /^[a-zA-Z0-9._%+@-]+$/;
const STRICT_EMAIL_REGEX =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9._%+-]{0,62}[a-zA-Z0-9])?@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

/**
 * Valida y normaliza el payload de registro de nueva cuenta de Solicitante.
 * Lanza ValidationError (HTTP 400) con mapa detallado de campos ante incumplimientos.
 */
export function validateRegisterPayload(body = {}) {
  const campos = {};
  const rawNombre = typeof body.nombre === 'string' ? body.nombre : '';
  const cleanNombre = rawNombre.trim();

  if (!cleanNombre) {
    campos.nombre = 'El nombre completo es obligatorio y no puede estar vacío.';
  } else if (CONTROL_CHAR_REGEX.test(rawNombre)) {
    campos.nombre = 'El nombre contiene caracteres de control no permitidos.';
  } else if (MULTI_SPACE_REGEX.test(cleanNombre)) {
    campos.nombre = 'El nombre no debe contener múltiples espacios seguidos.';
  } else if (cleanNombre.length < NOMBRE_MIN_LENGTH) {
    campos.nombre = `El nombre debe tener al menos ${NOMBRE_MIN_LENGTH} caracteres.`;
  } else if (cleanNombre.length > NOMBRE_MAX_LENGTH) {
    campos.nombre = `El nombre no puede superar los ${NOMBRE_MAX_LENGTH} caracteres.`;
  } else if (/\d/.test(cleanNombre)) {
    campos.nombre = 'El nombre no debe contener números.';
  } else if (!ALLOWED_NAME_REGEX.test(cleanNombre)) {
    campos.nombre = 'El nombre solo admite letras, espacios simples, punto, guion o apóstrofe.';
  }

  const rawEmail = typeof body.email === 'string' ? body.email : '';
  const trimmedEmail = rawEmail.trim();

  if (!trimmedEmail) {
    campos.email = 'El correo electrónico es obligatorio y no puede estar vacío.';
  } else if (CONTROL_CHAR_REGEX.test(rawEmail)) {
    campos.email = 'El correo electrónico contiene caracteres no permitidos.';
  } else if (WHITESPACE_REGEX.test(rawEmail)) {
    campos.email = 'El correo electrónico no debe contener espacios en blanco.';
  } else if (trimmedEmail.length < EMAIL_MIN_LENGTH) {
    campos.email = `El correo electrónico debe tener al menos ${EMAIL_MIN_LENGTH} caracteres.`;
  } else if (trimmedEmail.length > EMAIL_MAX_LENGTH) {
    campos.email = `El correo electrónico no puede superar los ${EMAIL_MAX_LENGTH} caracteres.`;
  } else if (!ALLOWED_EMAIL_CHARS_REGEX.test(trimmedEmail)) {
    campos.email = 'El correo solo admite letras, números y los símbolos . _ % + - @.';
  } else if (trimmedEmail.includes('..') || !STRICT_EMAIL_REGEX.test(trimmedEmail)) {
    campos.email = 'Ingresa un correo válido con dominio (ejemplo: usuario@helpdesk.test).';
  }

  const rawPassword = typeof body.password === 'string' ? body.password : '';
  if (!rawPassword || !rawPassword.trim()) {
    campos.password = 'La contraseña es obligatoria y no puede contener solo espacios.';
  } else if (CONTROL_CHAR_REGEX.test(rawPassword)) {
    campos.password = 'La contraseña contiene caracteres de control no permitidos.';
  } else if (WHITESPACE_REGEX.test(rawPassword)) {
    campos.password = 'La contraseña no debe contener espacios en blanco.';
  } else if (rawPassword.length < PASSWORD_MIN_LENGTH) {
    campos.password = `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`;
  } else if (rawPassword.length > PASSWORD_MAX_LENGTH) {
    campos.password = `La contraseña no puede superar los ${PASSWORD_MAX_LENGTH} caracteres.`;
  } else if (!/[A-Z]/.test(rawPassword)) {
    campos.password = 'La contraseña debe incluir al menos una letra mayúscula.';
  } else if (!/[a-z]/.test(rawPassword)) {
    campos.password = 'La contraseña debe incluir al menos una letra minúscula.';
  } else if (!/[0-9]/.test(rawPassword)) {
    campos.password = 'La contraseña debe incluir al menos un número.';
  } else if (!/[^A-Za-z0-9\s]/.test(rawPassword)) {
    campos.password = 'La contraseña debe incluir al menos un carácter especial (ej. ! @ # $ %).';
  }

  const rawConfirm = typeof body.confirmPassword === 'string' ? body.confirmPassword : '';
  if (!rawConfirm) {
    campos.confirmPassword = 'Debes confirmar la contraseña.';
  } else if (rawConfirm !== rawPassword) {
    campos.confirmPassword = 'Las contraseñas no coinciden.';
  }

  if (Object.keys(campos).length > 0) {
    throw new ValidationError('Revisa los campos del formulario de registro.', campos);
  }

  return {
    nombre: cleanNombre,
    email: trimmedEmail.toLowerCase(),
    password: rawPassword,
  };
}
