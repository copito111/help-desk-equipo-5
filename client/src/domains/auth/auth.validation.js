export const NOMBRE_MIN_LENGTH = 3;
export const NOMBRE_MAX_LENGTH = 120;
export const EMAIL_MIN_LENGTH = 6;
export const EMAIL_MAX_LENGTH = 255;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

const CONTROL_CHAR_REGEX = /[\u0000-\u001F\u007F]/;
const WHITESPACE_REGEX = /\s/;
const MULTI_SPACE_REGEX = /\s{2,}/;
const ALLOWED_NAME_REGEX =
  /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü][A-Za-zÁÉÍÓÚáéíóúÑñÜü .'-]{1,118}[A-Za-zÁÉÍÓÚáéíóúÑñÜü.]$/;
const ALLOWED_EMAIL_CHARS_REGEX = /^[a-zA-Z0-9._%+@-]+$/;
const STRICT_EMAIL_REGEX =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9._%+-]{0,62}[a-zA-Z0-9])?@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*\.[a-zA-Z]{2,}$/;

/**
 * Valida el nombre completo en el registro de cuenta:
 * - No vacío ni solo espacios
 * - Rango de 3 a 120 caracteres (tras trim)
 * - Sin números ni símbolos extraños
 * - Sin espacios múltiples consecutivos
 */
export function validateRegisterName(rawName) {
  const value = typeof rawName === 'string' ? rawName : '';
  const trimmed = value.trim();

  const hasText = trimmed.length > 0;
  const noControl = !CONTROL_CHAR_REGEX.test(value);
  const validRange =
    trimmed.length >= NOMBRE_MIN_LENGTH && trimmed.length <= NOMBRE_MAX_LENGTH;
  const noDigits = hasText && !/\d/.test(trimmed);
  const noMultiSpaces = hasText && !MULTI_SPACE_REGEX.test(trimmed);
  const validChars =
    hasText && noControl && noDigits && noMultiSpaces && ALLOWED_NAME_REGEX.test(trimmed);

  const rules = [
    { id: 'required', label: 'No vacío', passed: hasText },
    {
      id: 'range',
      label: `${NOMBRE_MIN_LENGTH}–${NOMBRE_MAX_LENGTH} caracteres`,
      passed: validRange,
    },
    { id: 'letters', label: 'Solo letras (sin números)', passed: noDigits && validChars },
    { id: 'spaces', label: 'Sin espacios dobles', passed: noMultiSpaces },
  ];

  let error = '';
  if (!hasText) {
    error = 'El nombre completo es obligatorio y no puede estar vacío.';
  } else if (!noControl) {
    error = 'El nombre contiene caracteres de control no permitidos.';
  } else if (!noMultiSpaces) {
    error = 'El nombre no debe contener múltiples espacios seguidos.';
  } else if (trimmed.length < NOMBRE_MIN_LENGTH) {
    error = `El nombre debe tener al menos ${NOMBRE_MIN_LENGTH} caracteres.`;
  } else if (trimmed.length > NOMBRE_MAX_LENGTH) {
    error = `El nombre no puede superar los ${NOMBRE_MAX_LENGTH} caracteres.`;
  } else if (!noDigits) {
    error = 'El nombre no debe contener números.';
  } else if (!validChars) {
    error = 'El nombre solo admite letras, espacios simples, punto, guion o apóstrofe.';
  }

  return {
    isValid: error === '',
    error,
    cleanValue: trimmed,
    length: trimmed.length,
    rules,
  };
}

/**
 * Valida el correo electrónico de acceso o registro:
 * - No vacío ni solo espacios
 * - Sin espacios en blanco ni caracteres de control
 * - Rango de 6 a 255 caracteres
 * - Caracteres permitidos y estructura estándar usuario@dominio.ext
 */
export function validateLoginEmail(rawEmail) {
  const value = typeof rawEmail === 'string' ? rawEmail : '';
  const trimmed = value.trim();

  const hasText = trimmed.length > 0;
  const noSpaces = hasText && !WHITESPACE_REGEX.test(value);
  const noControl = !CONTROL_CHAR_REGEX.test(value);
  const validRange =
    trimmed.length >= EMAIL_MIN_LENGTH && trimmed.length <= EMAIL_MAX_LENGTH;
  const validChars = hasText && ALLOWED_EMAIL_CHARS_REGEX.test(trimmed);
  const validFormat =
    hasText &&
    noSpaces &&
    noControl &&
    validRange &&
    !trimmed.includes('..') &&
    STRICT_EMAIL_REGEX.test(trimmed);

  const rules = [
    { id: 'required', label: 'No vacío', passed: hasText },
    { id: 'spaces', label: 'Sin espacios', passed: noSpaces },
    {
      id: 'range',
      label: `Entre ${EMAIL_MIN_LENGTH} y ${EMAIL_MAX_LENGTH} caracteres`,
      passed: validRange,
    },
    {
      id: 'format',
      label: 'Formato válido (usuario@dominio.ext)',
      passed: validFormat,
    },
  ];

  let error = '';
  if (!hasText) {
    error = 'El correo electrónico es obligatorio y no puede estar vacío.';
  } else if (CONTROL_CHAR_REGEX.test(value)) {
    error = 'El correo electrónico contiene caracteres no permitidos.';
  } else if (WHITESPACE_REGEX.test(value)) {
    error = 'El correo electrónico no debe contener espacios en blanco.';
  } else if (trimmed.length < EMAIL_MIN_LENGTH) {
    error = `El correo electrónico debe tener al menos ${EMAIL_MIN_LENGTH} caracteres.`;
  } else if (trimmed.length > EMAIL_MAX_LENGTH) {
    error = `El correo electrónico no puede superar los ${EMAIL_MAX_LENGTH} caracteres.`;
  } else if (!validChars) {
    error = 'El correo solo admite letras, números y los símbolos . _ % + - @.';
  } else if (!validFormat) {
    error = 'Ingresa un correo válido con dominio (ejemplo: usuario@helpdesk.test).';
  }

  return {
    isValid: error === '',
    error,
    cleanValue: trimmed.toLowerCase(),
    length: value.length,
    rules,
  };
}

/**
 * Valida la contraseña de acceso o registro:
 * - No vacía ni solo espacios
 * - Sin espacios en blanco ni caracteres de control
 * - Rango de 8 a 128 caracteres
 * - Mayúscula, minúscula, número y carácter especial
 */
export function validateLoginPassword(rawPassword) {
  const value = typeof rawPassword === 'string' ? rawPassword : '';
  const hasText = value.trim().length > 0;
  const noSpaces = hasText && !WHITESPACE_REGEX.test(value);
  const noControl = !CONTROL_CHAR_REGEX.test(value);
  const validRange =
    value.length >= PASSWORD_MIN_LENGTH && value.length <= PASSWORD_MAX_LENGTH;
  const hasUpper = /[A-Z]/.test(value);
  const hasLower = /[a-z]/.test(value);
  const hasDigit = /[0-9]/.test(value);
  const hasSymbol = /[^A-Za-z0-9\s]/.test(value);

  const rules = [
    {
      id: 'range',
      label: `${PASSWORD_MIN_LENGTH}–${PASSWORD_MAX_LENGTH} caracteres`,
      passed: validRange,
    },
    { id: 'upper', label: 'Una mayúscula (A-Z)', passed: hasUpper },
    { id: 'lower', label: 'Una minúscula (a-z)', passed: hasLower },
    { id: 'digit', label: 'Un número (0-9)', passed: hasDigit },
    { id: 'symbol', label: 'Un símbolo (!@#$...)', passed: hasSymbol },
    { id: 'spaces', label: 'Sin espacios', passed: noSpaces },
  ];

  const passedCount = rules.filter((r) => r.passed).length;
  let strength = 'vacia';
  if (value.length > 0) {
    if (passedCount <= 2) strength = 'debil';
    else if (passedCount <= 5) strength = 'media';
    else strength = 'fuerte';
  }

  let error = '';
  if (!value || !hasText) {
    error = 'La contraseña es obligatoria y no puede contener solo espacios.';
  } else if (!noControl) {
    error = 'La contraseña contiene caracteres de control no permitidos.';
  } else if (WHITESPACE_REGEX.test(value)) {
    error = 'La contraseña no debe contener espacios en blanco.';
  } else if (value.length < PASSWORD_MIN_LENGTH) {
    error = `La contraseña debe tener al menos ${PASSWORD_MIN_LENGTH} caracteres.`;
  } else if (value.length > PASSWORD_MAX_LENGTH) {
    error = `La contraseña no puede superar los ${PASSWORD_MAX_LENGTH} caracteres.`;
  } else if (!hasUpper) {
    error = 'La contraseña debe incluir al menos una letra mayúscula.';
  } else if (!hasLower) {
    error = 'La contraseña debe incluir al menos una letra minúscula.';
  } else if (!hasDigit) {
    error = 'La contraseña debe incluir al menos un número.';
  } else if (!hasSymbol) {
    error = 'La contraseña debe incluir al menos un carácter especial (ej. ! @ # $ %).';
  }

  return {
    isValid: error === '',
    error,
    length: value.length,
    rules,
    strength,
  };
}

/**
 * Valida la confirmación de contraseña durante el registro.
 */
export function validateConfirmPassword(rawConfirm, rawPassword) {
  const confirm = typeof rawConfirm === 'string' ? rawConfirm : '';
  const password = typeof rawPassword === 'string' ? rawPassword : '';

  let error = '';
  if (!confirm) {
    error = 'Debes confirmar tu contraseña.';
  } else if (confirm !== password) {
    error = 'Las contraseñas no coinciden.';
  }

  return {
    isValid: error === '',
    error,
    matches: confirm.length > 0 && confirm === password,
  };
}

/**
 * Ejecuta la validación integral del formulario de inicio de sesión.
 */
export function validateLoginCredentials({ email, password }) {
  const emailCheck = validateLoginEmail(email);
  const passwordCheck = validateLoginPassword(password);
  const errors = {};

  if (!emailCheck.isValid) {
    errors.email = emailCheck.error;
  }
  if (!passwordCheck.isValid) {
    errors.password = passwordCheck.error;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    cleanEmail: emailCheck.cleanValue,
    emailCheck,
    passwordCheck,
  };
}

/**
 * Ejecuta la validación integral del formulario de registro de cuenta.
 */
export function validateRegistrationForm({ nombre, email, password, confirmPassword }) {
  const nameCheck = validateRegisterName(nombre);
  const emailCheck = validateLoginEmail(email);
  const passwordCheck = validateLoginPassword(password);
  const confirmCheck = validateConfirmPassword(confirmPassword, password);
  const errors = {};

  if (!nameCheck.isValid) errors.nombre = nameCheck.error;
  if (!emailCheck.isValid) errors.email = emailCheck.error;
  if (!passwordCheck.isValid) errors.password = passwordCheck.error;
  if (!confirmCheck.isValid) errors.confirmPassword = confirmCheck.error;

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    cleanData: {
      nombre: nameCheck.cleanValue,
      email: emailCheck.cleanValue,
      password: typeof password === 'string' ? password : '',
      confirmPassword: typeof confirmPassword === 'string' ? confirmPassword : '',
    },
    nameCheck,
    emailCheck,
    passwordCheck,
    confirmCheck,
  };
}
