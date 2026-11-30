import React, { useState } from 'react';
import { api } from '../api.js';

export function LoginView({ onLoginSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      const data = await api.post('/api/auth/login', {
        email: cleanEmail,
        password,
      });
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
    <div className="login-wrapper">
      <div className="card login-card">
        <h1 className="card-title">Iniciar sesión</h1>
        <p className="card-description">
          Ingrese con su cuenta aprovisionada para acceder a la Mesa de Ayuda.
        </p>

        {generalError && (
          <div className="alert alert-error" role="alert">
            <span aria-hidden="true">⚠️</span>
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
            <input
              id="login-password"
              type="password"
              className={`form-input ${errors.password ? 'is-invalid' : ''}`}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby={errors.password ? 'error-password' : undefined}
              aria-invalid={!!errors.password}
              disabled={isSubmitting}
              autoComplete="current-password"
            />
            {errors.password && (
              <span id="error-password" className="form-error" role="alert">
                {errors.password}
              </span>
            )}
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Iniciando sesión...' : 'Ingresar'}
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
            <span>Usar →</span>
          </button>
          <button
            type="button"
            className="demo-pill-btn"
            onClick={() => handleSelectDemo('agente@helpdesk.test')}
            disabled={isSubmitting}
          >
            <span><strong>Agente:</strong> agente@helpdesk.test</span>
            <span>Usar →</span>
          </button>
        </div>
      </div>
    </div>
  );
}
