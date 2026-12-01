const CATEGORY_PATTERNS = {
  red: /\b(red|redes|wifi|wi-fi|internet|conexion|conexión|ethernet|vpn|dns|ip|enlace|enlaces|enrutador|router|switch)\b/i,
  acceso: /\b(acceso|accesos|clave|claves|password|passwords|contraseña|contraseñas|usuario|usuarios|permiso|permisos|login|autenticacion|autenticación|bloqueado|bloqueada|credencial|credenciales)\b/i,
  hardware: /\b(hardware|teclado|teclados|mouse|pantalla|pantallas|monitor|monitores|disco|discos|ram|impresora|impresoras|cargador|cargadores|corriente|enciende|bateria|batería|procesador|computador|computadores|laptop|laptops|servidor|servidores|pc)\b/i,
  software: /\b(software|windows|office|excel|word|bug|bugs|error|errores|sistema|sistemas|instalacion|instalación|programa|programas|actualizacion|actualización|app|apps|crash|aplicacion|aplicación|aplicaciones)\b/i,
};

/**
 * Heurística local determinista con límites de palabra (\b).
 * Devuelve null si no hay señales o si existen señales claras de múltiples categorías.
 *
 * @param {string} text
 * @returns {string | null}
 */
export function classifyLocally(text) {
  const clean = (text || '').toLowerCase();
  if (!clean.trim()) return null;

  const detected = [];

  for (const [categoria, pattern] of Object.entries(CATEGORY_PATTERNS)) {
    if (pattern.test(clean)) {
      detected.push(categoria);
    }
  }

  return detected.length === 1 ? detected[0] : null;
}
