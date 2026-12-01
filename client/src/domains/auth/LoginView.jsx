import React, { useState, useRef, useEffect } from 'react';
import gsap from 'gsap';
import {
  AlertTriangle,
  ArrowRight,
  Eye,
  EyeOff,
  LifeBuoy,
  ShieldCheck,
  Sparkles,
  Clock,
  Sun,
  Moon,
} from 'lucide-react';
import { authApi } from './auth.api.js';

export function LoginView({ onLoginSuccess, theme, onToggleTheme }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loginScopeRef = useRef(null);
  const isDark = theme === 'dark';

  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          '[data-login-stagger]',
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.48,
            stagger: 0.08,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          }
        );
      }, loginScopeRef);
      return () => ctx.revert();
    });
    return () => mm.revert();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');
    const newErrors = {};

    const cleanEmail = email.trim();
    if (!cleanEmail) {
      newErrors.email = 'El correo electrónico es obligatorio';
    }
    if (!password) {
      newErrors.password = 'La contraseña es obligatoria';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const data = await authApi.login(cleanEmail, password);
      if (data?.usuario) {
        onLoginSuccess(data.usuario);
      }
    } catch (err) {
      if (err.campos) {
        setErrors(err.campos);
      } else {
        setGeneralError(err.message || 'Error al iniciar sesión');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('DemoPass123!');
    setErrors({});
    setGeneralError('');
  };

  return (
    <div ref={loginScopeRef} className="login-page">
      <header className="floating-topbar login-floating-bar" role="banner">
        <div className="floating-topbar-inner">
          <div className="topbar-left">
            <div className="sidebar-brand-mark" aria-hidden="true">
              <LifeBuoy size={18} strokeWidth={2.2} />
            </div>
            <div>
              <span className="brand-title-dark">Help Desk con IA</span>
              <span className="brand-subtitle-dark">Equipo 5 · Mesa de soporte</span>
            </div>
          </div>
          <div className="topbar-right">
            <span className="topbar-ai-pill is-gemini">
              <Sparkles size={14} aria-hidden="true" />
              <span>Asistencia inteligente</span>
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

      <main className="login-main" role="main">
        <div className="login-grid">
          <section className="login-showcase" data-login-stagger aria-label="Descripción de la plataforma">
            <span className="showcase-pill">Operación unificada de soporte</span>
            <h1 className="showcase-title">
              Atiende incidentes con trazabilidad clara y clasificación asistida.
            </h1>
            <p className="showcase-lead">
              Centraliza el registro de solicitudes, coordina la cola de agentes sin colisiones y conecta tu API Key de Google Gemini desde la interfaz.
            </p>
            <div className="showcase-points">
              <div className="showcase-point">
                <Clock size={18} aria-hidden="true" />
                <div>
                  <strong>Seguimiento en tiempo real</strong>
                  <span>Historial inmutable de cada cambio de estado.</span>
                </div>
              </div>
              <div className="showcase-point">
                <Sparkles size={18} aria-hidden="true" />
                <div>
                  <strong>Asistente chatbot y sugerencias IA</strong>
                  <span>Guía contextual de flujo y clasificación con Gemini o modo local.</span>
                </div>
              </div>
              <div className="showcase-point">
                <ShieldCheck size={18} aria-hidden="true" />
                <div>
                  <strong>Sesiones seguras por rol</strong>
                  <span>Separación estricta entre Solicitante y Agente.</span>
                </div>
              </div>
            </div>
          </section>

          <div className="card login-card" data-login-stagger>
            <h2 className="card-title">Iniciar sesión</h2>
            <p className="card-description">
              Ingrese con su cuenta aprovisionada para acceder a la Mesa de Ayuda.
            </p>

            {generalError && (
              <div className="alert alert-error" role="alert">
                <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
                <span>{generalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-col" noValidate>
              <div className="form-group">
                <label htmlFor="login-email" className="form-label">
                  Correo electrónico
                </label>
                <input
                  id="login-email"
                  type="email"
                  className={`form-input ${errors.email ? 'is-invalid' : ''}`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ejemplo@helpdesk.test"
                  aria-describedby={errors.email ? 'error-email' : undefined}
                  aria-invalid={!!errors.email}
                  disabled={isSubmitting}
                  autoComplete="username"
                />
                {errors.email && (
                  <span id="error-email" className="form-error" role="alert">
                    {errors.email}
                  </span>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="login-password" className="form-label">
                  Contraseña
                </label>
                <div className="input-with-action">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    className={`form-input ${errors.password ? 'is-invalid' : ''}`}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    aria-describedby={errors.password ? 'error-password' : undefined}
                    aria-invalid={!!errors.password}
                    disabled={isSubmitting}
                    autoComplete="current-password"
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
                {errors.password && (
                  <span id="error-password" className="form-error" role="alert">
                    {errors.password}
                  </span>
                )}
              </div>

              <button
                type="submit"
                className="btn-primary btn-with-icon"
                disabled={isSubmitting}
                style={{ justifyContent: 'center' }}
              >
                <span>{isSubmitting ? 'Iniciando sesión...' : 'Ingresar'}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </form>

            <div className="demo-pills">
              <p className="form-hint" style={{ fontWeight: 600 }}>Cuentas de demostración:</p>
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
          </div>
        </div>
      </main>
    </div>
  );
}
