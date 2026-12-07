import React, { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Circle,
  Eye,
  EyeOff,
  LifeBuoy,
  LogIn,
  ShieldCheck,
  Sparkles,
  Clock,
  Sun,
  Moon,
  UserPlus,
} from 'lucide-react';
import { authApi } from './auth.api.js';
import {
  EMAIL_MAX_LENGTH,
  NOMBRE_MAX_LENGTH,
  PASSWORD_MAX_LENGTH,
  validateConfirmPassword,
  validateLoginCredentials,
  validateLoginEmail,
  validateLoginPassword,
  validateRegisterName,
  validateRegistrationForm,
} from './auth.validation.js';

const STRENGTH_LABELS = {
  vacia: 'Sin evaluar',
  debil: 'Básica',
  media: 'Intermedia',
  fuerte: 'Fuerte',
};

export function LoginView({
  initialMode = 'login',
  onLoginSuccess,
  onBackToPortal,
  theme,
  onToggleTheme,
}) {
  const [mode, setMode] = useState(initialMode === 'register' ? 'register' : 'login');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [touched, setTouched] = useState({
    nombre: false,
    email: false,
    password: false,
    confirmPassword: false,
  });
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loginScopeRef = useRef(null);
  const nombreInputRef = useRef(null);
  const emailInputRef = useRef(null);
  const passwordInputRef = useRef(null);
  const confirmInputRef = useRef(null);
  const isDark = theme === 'dark';
  const isRegister = mode === 'register';

  useEffect(() => {
    setMode(initialMode === 'register' ? 'register' : 'login');
  }, [initialMode]);

  const nameCheck = validateRegisterName(nombre);
  const emailCheck = validateLoginEmail(email);
  const passwordCheck = validateLoginPassword(password);
  const confirmCheck = validateConfirmPassword(confirmPassword, password);

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          '[data-login-stagger]',
          { y: 12, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.38,
            stagger: 0.06,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }, loginScopeRef);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  const switchMode = (nextMode) => {
    if (nextMode === mode || isSubmitting) return;
    setMode(nextMode);
    setErrors({});
    setGeneralError('');
    setTouched({
      nombre: false,
      email: false,
      password: false,
      confirmPassword: false,
    });
    setConfirmPassword('');
  };

  const handleNombreChange = (value) => {
    setNombre(value);
    setGeneralError('');
    if (touched.nombre || errors.nombre) {
      const check = validateRegisterName(value);
      setErrors((prev) => ({ ...prev, nombre: check.error || undefined }));
    }
  };

  const handleEmailChange = (value) => {
    setEmail(value);
    setGeneralError('');
    if (touched.email || errors.email) {
      const check = validateLoginEmail(value);
      setErrors((prev) => ({ ...prev, email: check.error || undefined }));
    }
  };

  const handlePasswordChange = (value) => {
    setPassword(value);
    setGeneralError('');
    if (touched.password || errors.password) {
      const check = validateLoginPassword(value);
      setErrors((prev) => ({ ...prev, password: check.error || undefined }));
    }
    if (isRegister && (touched.confirmPassword || errors.confirmPassword)) {
      const cCheck = validateConfirmPassword(confirmPassword, value);
      setErrors((prev) => ({ ...prev, confirmPassword: cCheck.error || undefined }));
    }
  };

  const handleConfirmChange = (value) => {
    setConfirmPassword(value);
    setGeneralError('');
    if (touched.confirmPassword || errors.confirmPassword) {
      const check = validateConfirmPassword(value, password);
      setErrors((prev) => ({ ...prev, confirmPassword: check.error || undefined }));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    if (field === 'nombre') {
      const check = validateRegisterName(nombre);
      setErrors((prev) => ({ ...prev, nombre: check.error || undefined }));
    } else if (field === 'email') {
      const check = validateLoginEmail(email);
      setErrors((prev) => ({ ...prev, email: check.error || undefined }));
    } else if (field === 'password') {
      const check = validateLoginPassword(password);
      setErrors((prev) => ({ ...prev, password: check.error || undefined }));
    } else if (field === 'confirmPassword') {
      const check = validateConfirmPassword(confirmPassword, password);
      setErrors((prev) => ({ ...prev, confirmPassword: check.error || undefined }));
    }
  };

  const focusFirstError = (fieldErrors) => {
    if (fieldErrors.nombre) nombreInputRef.current?.focus();
    else if (fieldErrors.email) emailInputRef.current?.focus();
    else if (fieldErrors.password) passwordInputRef.current?.focus();
    else if (fieldErrors.confirmPassword) confirmInputRef.current?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');

    if (isRegister) {
      setTouched({
        nombre: true,
        email: true,
        password: true,
        confirmPassword: true,
      });

      const validation = validateRegistrationForm({
        nombre,
        email,
        password,
        confirmPassword,
      });
      if (!validation.isValid) {
        setErrors(validation.errors);
        focusFirstError(validation.errors);
        return;
      }

      setErrors({});
      setIsSubmitting(true);

      try {
        const data = await authApi.register(validation.cleanData);
        if (data?.usuario) {
          onLoginSuccess(data.usuario);
        }
      } catch (err) {
        if (err.campos) {
          setErrors(err.campos);
          focusFirstError(err.campos);
        } else {
          setGeneralError(err.message || 'No fue posible crear la cuenta.');
        }
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    setTouched((prev) => ({ ...prev, email: true, password: true }));

    const validation = validateLoginCredentials({ email, password });
    if (!validation.isValid) {
      setErrors(validation.errors);
      focusFirstError(validation.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const data = await authApi.login(validation.cleanEmail, password);
      if (data?.usuario) {
        onLoginSuccess(data.usuario);
      }
    } catch (err) {
      if (err.campos) {
        setErrors(err.campos);
        focusFirstError(err.campos);
      } else {
        setGeneralError(err.message || 'Error al iniciar sesión');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectDemo = (demoEmail) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword('DemoPass123!');
    setTouched({ nombre: false, email: true, password: true, confirmPassword: false });
    setErrors({});
    setGeneralError('');
  };

  return (
    <div ref={loginScopeRef} className="login-page login-page-enhanced">
      <header className="portal-navbar is-scrolled" role="banner">
        <div className="portal-navbar-inner">
          <div className="topbar-left">
            {typeof onBackToPortal === 'function' && (
              <button
                type="button"
                className="btn-secondary btn-with-icon login-back-btn"
                onClick={onBackToPortal}
              >
                <ArrowLeft size={15} aria-hidden="true" />
                <span>Portal</span>
              </button>
            )}
            <div className="sidebar-brand-mark" aria-hidden="true">
              <LifeBuoy size={18} strokeWidth={2.2} />
            </div>
            <div className="portal-brand-copy">
              <strong>Help Desk con IA</strong>
              <span>Equipo 5 · Acceso y registro</span>
            </div>
          </div>

          <div className="topbar-right">
            <span className="topbar-ai-pill is-gemini">
              <Sparkles size={14} aria-hidden="true" />
              <span>Sesión httpOnly</span>
            </span>
            {typeof onToggleTheme === 'function' && (
              <button
                type="button"
                className="topbar-icon-btn"
                onClick={onToggleTheme}
                aria-label={isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
                title={isDark ? 'Tema claro' : 'Tema oscuro'}
              >
                {isDark ? <Sun size={16} aria-hidden="true" /> : <Moon size={16} aria-hidden="true" />}
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="login-main login-main-enhanced" role="main">
        <div className="login-grid login-grid-enhanced">
          <section className="login-visual-panel" data-login-stagger aria-label="Descripción de la plataforma">
            <div className="login-banner-frame">
              <img
                src="/images/hero-banner.jpg"
                alt="Centro de soporte técnico de Help Desk con IA"
                className="login-banner-img"
              />
              <div className="login-banner-overlay" />
              <div className="login-banner-caption">
                <span className="portal-status-badge">
                  {isRegister ? 'Registro de nuevo Solicitante' : 'Acceso verificado por rol'}
                </span>
                <h1 className="showcase-title">
                  {isRegister
                    ? 'Crea tu perfil y reporta solicitudes con seguimiento en vivo.'
                    : 'Soporte técnico ordenado, verificable y asistido por IA.'}
                </h1>
                <p className="showcase-lead">
                  {isRegister
                    ? 'Regístrate en segundos como Solicitante. Tu contraseña se cifra con scrypt y tu sesión queda protegida con cookie httpOnly.'
                    : 'Ingresa con tu cuenta o regístrate para reportar incidentes y consultar cada actualización en PostgreSQL.'}
                </p>
              </div>
            </div>

            <div className="showcase-points">
              <div className="showcase-point">
                <Clock size={18} aria-hidden="true" />
                <div>
                  <strong>Seguimiento cronológico</strong>
                  <span>Cada ticket registra creación, edición, asignación, categoría y cierre.</span>
                </div>
              </div>
              <div className="showcase-point">
                <Sparkles size={18} aria-hidden="true" />
                <div>
                  <strong>IA con validación humana</strong>
                  <span>Sugiere categoría bajo demanda manteniendo siempre el selector manual.</span>
                </div>
              </div>
              <div className="showcase-point">
                <ShieldCheck size={18} aria-hidden="true" />
                <div>
                  <strong>Validación estricta de credenciales</strong>
                  <span>Verifica rango, formato, ausencia de espacios y composición antes del envío.</span>
                </div>
              </div>
            </div>
          </section>

          <div className="card login-card login-card-enhanced" data-login-stagger>
            <div className="auth-mode-tabs" role="tablist" aria-label="Modo de acceso">
              <button
                type="button"
                role="tab"
                id="tab-login"
                aria-selected={!isRegister}
                className={`auth-mode-tab ${!isRegister ? 'is-active' : ''}`}
                onClick={() => switchMode('login')}
                disabled={isSubmitting}
              >
                <LogIn size={15} aria-hidden="true" />
                <span>Iniciar sesión</span>
              </button>
              <button
                type="button"
                role="tab"
                id="tab-register"
                aria-selected={isRegister}
                className={`auth-mode-tab ${isRegister ? 'is-active' : ''}`}
                onClick={() => switchMode('register')}
                disabled={isSubmitting}
              >
                <UserPlus size={15} aria-hidden="true" />
                <span>Crear cuenta</span>
              </button>
            </div>

            <div className="login-card-head">
              <h2 className="card-title">{isRegister ? 'Crear cuenta de Solicitante' : 'Iniciar sesión'}</h2>
              <p className="card-description">
                {isRegister
                  ? 'Completa tus datos para crear tu perfil y acceder inmediatamente al panel de soporte.'
                  : 'Completa tus credenciales. Las reglas de formato se verifican en tiempo real.'}
              </p>
            </div>

            {generalError && (
              <div className="alert alert-error" role="alert">
                <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
                <span>{generalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-col" noValidate aria-busy={isSubmitting}>
              {isRegister && (
                <div className="form-group">
                  <div className="field-label-row">
                    <label htmlFor="register-nombre" className="form-label">
                      Nombre completo
                    </label>
                    <span className="counter-text">
                      {nombre.trim().length} / {NOMBRE_MAX_LENGTH}
                    </span>
                  </div>
                  <input
                    id="register-nombre"
                    ref={nombreInputRef}
                    type="text"
                    maxLength={NOMBRE_MAX_LENGTH}
                    className={`form-input ${
                      errors.nombre ? 'is-invalid' : touched.nombre && nameCheck.isValid ? 'is-valid' : ''
                    }`}
                    value={nombre}
                    onChange={(e) => handleNombreChange(e.target.value)}
                    onBlur={() => handleBlur('nombre')}
                    placeholder="Ej. Laura Gómez Pérez"
                    aria-describedby={errors.nombre ? 'error-nombre nombre-rules' : 'nombre-rules'}
                    aria-invalid={!!errors.nombre}
                    disabled={isSubmitting}
                    autoComplete="name"
                    required
                  />
                  {errors.nombre && (
                    <span id="error-nombre" className="form-error" role="alert">
                      {errors.nombre}
                    </span>
                  )}
                  <ul id="nombre-rules" className="validation-checklist" aria-label="Reglas del nombre completo">
                    {nameCheck.rules.map((rule) => (
                      <li
                        key={rule.id}
                        className={`validation-rule-item ${
                          rule.passed ? 'is-ok' : touched.nombre || nombre.length > 0 ? 'is-pending' : ''
                        }`}
                      >
                        {rule.passed ? (
                          <Check size={13} aria-hidden="true" />
                        ) : (
                          <Circle size={11} aria-hidden="true" />
                        )}
                        <span className="sr-only">{rule.passed ? 'Cumplida: ' : 'Pendiente: '}</span>
                        <span>{rule.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="form-group">
                <div className="field-label-row">
                  <label htmlFor="login-email" className="form-label">
                    Correo electrónico
                  </label>
                  <span className="counter-text">
                    {email.length} / {EMAIL_MAX_LENGTH}
                  </span>
                </div>
                <input
                  id="login-email"
                  ref={emailInputRef}
                  type="email"
                  maxLength={EMAIL_MAX_LENGTH}
                  className={`form-input ${
                    errors.email ? 'is-invalid' : touched.email && emailCheck.isValid ? 'is-valid' : ''
                  }`}
                  value={email}
                  onChange={(e) => handleEmailChange(e.target.value)}
                  onBlur={() => handleBlur('email')}
                  placeholder="usuario@helpdesk.test"
                  aria-describedby={errors.email ? 'error-email email-rules' : 'email-rules'}
                  aria-invalid={!!errors.email}
                  disabled={isSubmitting}
                  autoComplete={isRegister ? 'email' : 'username'}
                  required
                />
                {errors.email && (
                  <span id="error-email" className="form-error" role="alert">
                    {errors.email}
                  </span>
                )}
                <ul id="email-rules" className="validation-checklist" aria-label="Reglas del correo electrónico">
                  {emailCheck.rules.map((rule) => (
                    <li
                      key={rule.id}
                      className={`validation-rule-item ${
                        rule.passed ? 'is-ok' : touched.email || email.length > 0 ? 'is-pending' : ''
                      }`}
                    >
                      {rule.passed ? (
                        <Check size={13} aria-hidden="true" />
                      ) : (
                        <Circle size={11} aria-hidden="true" />
                      )}
                      <span className="sr-only">{rule.passed ? 'Cumplida: ' : 'Pendiente: '}</span>
                      <span>{rule.label}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="form-group">
                <div className="field-label-row">
                  <label htmlFor="login-password" className="form-label">
                    Contraseña
                  </label>
                  <span className="counter-text">
                    {password.length} / {PASSWORD_MAX_LENGTH} · {STRENGTH_LABELS[passwordCheck.strength]}
                  </span>
                </div>
                <div className="input-with-action">
                  <input
                    id="login-password"
                    ref={passwordInputRef}
                    type={showPassword ? 'text' : 'password'}
                    maxLength={PASSWORD_MAX_LENGTH}
                    className={`form-input ${
                      errors.password ? 'is-invalid' : touched.password && passwordCheck.isValid ? 'is-valid' : ''
                    }`}
                    value={password}
                    onChange={(e) => handlePasswordChange(e.target.value)}
                    onBlur={() => handleBlur('password')}
                    placeholder="Mínimo 8 caracteres (Aa1!)"
                    aria-describedby={errors.password ? 'error-password password-rules' : 'password-rules'}
                    aria-invalid={!!errors.password}
                    disabled={isSubmitting}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    required
                  />
                  <button
                    type="button"
                    className="input-icon-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>

                <div className="password-strength-meter" data-strength={passwordCheck.strength} aria-hidden="true">
                  <span className="strength-seg" />
                  <span className="strength-seg" />
                  <span className="strength-seg" />
                </div>

                {errors.password && (
                  <span id="error-password" className="form-error" role="alert">
                    {errors.password}
                  </span>
                )}

                <ul id="password-rules" className="validation-checklist" aria-label="Reglas de la contraseña">
                  {passwordCheck.rules.map((rule) => (
                    <li
                      key={rule.id}
                      className={`validation-rule-item ${
                        rule.passed ? 'is-ok' : touched.password || password.length > 0 ? 'is-pending' : ''
                      }`}
                    >
                      {rule.passed ? (
                        <Check size={13} aria-hidden="true" />
                      ) : (
                        <Circle size={11} aria-hidden="true" />
                      )}
                      <span className="sr-only">{rule.passed ? 'Cumplida: ' : 'Pendiente: '}</span>
                      <span>{rule.label}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {isRegister && (
                <>
                  <div className="form-group">
                    <label htmlFor="register-confirm-password" className="form-label">
                      Confirmar contraseña
                    </label>
                    <div className="input-with-action">
                      <input
                        id="register-confirm-password"
                        ref={confirmInputRef}
                        type={showConfirmPassword ? 'text' : 'password'}
                        maxLength={PASSWORD_MAX_LENGTH}
                        className={`form-input ${
                          errors.confirmPassword
                            ? 'is-invalid'
                            : confirmCheck.matches
                            ? 'is-valid'
                            : ''
                        }`}
                        value={confirmPassword}
                        onChange={(e) => handleConfirmChange(e.target.value)}
                        onBlur={() => handleBlur('confirmPassword')}
                        placeholder="Repite exactamente tu contraseña"
                        aria-describedby={
                          errors.confirmPassword ? 'error-confirm-password' : 'hint-confirm-password'
                        }
                        aria-invalid={!!errors.confirmPassword}
                        disabled={isSubmitting}
                        autoComplete="new-password"
                        required
                      />
                      <button
                        type="button"
                        className="input-icon-btn"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? 'Ocultar confirmación de contraseña'
                            : 'Mostrar confirmación de contraseña'
                        }
                      >
                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                    </div>
                    {errors.confirmPassword ? (
                      <span id="error-confirm-password" className="form-error" role="alert">
                        {errors.confirmPassword}
                      </span>
                    ) : (
                      <span
                        id="hint-confirm-password"
                        className={`form-hint ${confirmCheck.matches ? 'confirm-match-ok' : ''}`}
                      >
                        {confirmCheck.matches
                          ? 'Las contraseñas coinciden correctamente.'
                          : 'Debe coincidir exactamente con la contraseña ingresada.'}
                      </span>
                    )}
                  </div>

                  <p className="register-role-notice">
                    <ShieldCheck size={15} aria-hidden="true" />
                    <span>
                      Tu cuenta se creará con perfil <strong>Solicitante</strong> e ingresarás automáticamente.
                      Los perfiles de agente se provisionan por administración.
                    </span>
                  </p>
                </>
              )}

              <button
                type="submit"
                className="btn-primary btn-with-icon"
                disabled={isSubmitting}
                style={{ justifyContent: 'center' }}
              >
                <span>
                  {isSubmitting
                    ? isRegister
                      ? 'Creando cuenta...'
                      : 'Iniciando sesión...'
                    : isRegister
                    ? 'Crear cuenta e ingresar'
                    : 'Ingresar a la plataforma'}
                </span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </form>

            <div className="auth-switch-prompt">
              {isRegister ? (
                <>
                  <span>¿Ya tienes una cuenta?</span>
                  <button
                    type="button"
                    className="auth-switch-link"
                    onClick={() => switchMode('login')}
                    disabled={isSubmitting}
                  >
                    Iniciar sesión
                  </button>
                </>
              ) : (
                <>
                  <span>¿Aún no tienes cuenta?</span>
                  <button
                    type="button"
                    className="auth-switch-link"
                    onClick={() => switchMode('register')}
                    disabled={isSubmitting}
                  >
                    Regístrate aquí
                  </button>
                </>
              )}
            </div>

            {!isRegister && (
              <div className="demo-pills">
                <p className="form-hint" style={{ fontWeight: 600 }}>Cuentas de demostración (formación):</p>
                <button
                  type="button"
                  className="demo-pill-btn"
                  onClick={() => handleSelectDemo('solicitante@helpdesk.test')}
                  disabled={isSubmitting}
                >
                  <span><strong>Solicitante:</strong> solicitante@helpdesk.test</span>
                  <span className="demo-pill-action">
                    Usar <ArrowRight size={13} aria-hidden="true" />
                  </span>
                </button>
                <button
                  type="button"
                  className="demo-pill-btn"
                  onClick={() => handleSelectDemo('agente@helpdesk.test')}
                  disabled={isSubmitting}
                >
                  <span><strong>Agente:</strong> agente@helpdesk.test</span>
                  <span className="demo-pill-action">
                    Usar <ArrowRight size={13} aria-hidden="true" />
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
