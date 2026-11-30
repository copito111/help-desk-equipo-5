import React, { useState, useEffect } from 'react';
import { api, setUnauthorizedHandler } from './api.js';
import { LoginView } from './components/LoginView.jsx';
import { SolicitanteView } from './components/SolicitanteView.jsx';
import { AgenteView } from './components/AgenteView.jsx';

export function App() {
  const [usuario, setUsuario] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);

  // Inicializar verificación de sesión activa y registrar manejador de 401
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setUsuario(null);
    });

    const checkCurrentSession = async () => {
      try {
        const data = await api.get('/api/auth/me');
        if (data?.usuario) {
          setUsuario(data.usuario);
        }
      } catch {
        // No hay sesión activa o expiró
        setUsuario(null);
      } finally {
        setLoadingSession(false);
      }
    };

    checkCurrentSession();
  }, []);

  const handleLogout = async () => {
    try {
      await api.post('/api/auth/logout');
    } catch (err) {
      console.warn('Error en cierre de sesión:', err.message);
    } finally {
      setUsuario(null);
    }
  };

  return (
    <div className="app-container">
      <header className="site-header" role="banner">
        <div className="header-content">
          <div className="brand-section">
            <h1 className="brand-title">Help Desk con IA</h1>
            <span className="brand-badge">Equipo 5 · MVP</span>
          </div>

          {usuario && (
            <nav className="user-nav" aria-label="Navegación de usuario">
              <div className="user-info">
                <p className="user-name">{usuario.nombre}</p>
                <p className="user-role">
                  Rol: <strong>{usuario.rol === 'solicitante' ? 'Solicitante' : 'Agente de soporte'}</strong>
                </p>
              </div>
              <button
                type="button"
                className="btn-logout"
                onClick={handleLogout}
              >
                Cerrar sesión
              </button>
            </nav>
          )}
        </div>
      </header>

      <main className="main-content" role="main">
        {loadingSession ? (
          <div style={{ textAlign: 'center', padding: '3rem 1rem' }} role="status">
            <p className="form-hint" style={{ fontSize: '1rem' }}>Comprobando sesión activa...</p>
          </div>
        ) : !usuario ? (
          <LoginView onLoginSuccess={setUsuario} />
        ) : usuario.rol === 'solicitante' ? (
          <SolicitanteView />
        ) : usuario.rol === 'agente' ? (
          <AgenteView usuario={usuario} />
        ) : (
          <div className="alert alert-error" role="alert">
            <span>Rol de usuario desconocido o no autorizado.</span>
          </div>
        )}
      </main>

      <footer className="site-footer" role="contentinfo">
        <p>Mesa de Ayuda con IA · Formación Equipo 5 · Arquitectura Node.js, Express y React</p>
      </footer>
    </div>
  );
}
