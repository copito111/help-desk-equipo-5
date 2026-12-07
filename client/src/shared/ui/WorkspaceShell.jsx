import React, { useState, useRef, useEffect } from 'react';
import {
  Home,
  LifeBuoy,
  LogOut,
  Menu,
  X,
  Sparkles,
  Cpu,
  Sun,
  Moon,
  MessageSquare,
} from 'lucide-react';
import { useGsapScrollEffects } from '../hooks/useGsapScrollEffects.js';

function getInitials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'HD';
}

export function WorkspaceShell({
  usuario,
  navItems,
  activeNav,
  onSelectNav,
  onOpenPortal,
  pageTitle,
  pageSubtitle,
  aiConfig,
  onOpenAiSettings,
  onLogout,
  revealKey,
  theme,
  onToggleTheme,
  assistantOpen,
  onToggleAssistant,
  rightPanel,
  children,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const scopeRef = useRef(null);
  const topbarRef = useRef(null);
  const progressRef = useRef(null);

  useGsapScrollEffects({
    scopeRef,
    topbarRef,
    progressRef,
    deps: [activeNav, revealKey],
  });

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleNavClick = (id) => {
    onSelectNav(id);
    setMobileMenuOpen(false);
  };

  const isGeminiActive = aiConfig?.provider === 'gemini' && aiConfig?.hasApiKey;
  const isDark = theme === 'dark';

  return (
    <div ref={scopeRef} className="workspace-shell workspace-shell-topnav">
      <header ref={topbarRef} className="floating-topbar workspace-topnav" role="banner">
        <div className="floating-topbar-inner workspace-topnav-inner">
          <div className="topbar-left workspace-brand-group">
            <button
              type="button"
              className="topbar-menu-btn"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="workspace-mobile-nav"
              aria-label={mobileMenuOpen ? 'Cerrar menú de módulos' : 'Abrir menú de módulos'}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <button
              type="button"
              className="workspace-brand-btn"
              onClick={onOpenPortal}
              title="Ver portada principal del Help Desk"
            >
              <span className="sidebar-brand-mark" aria-hidden="true">
                <LifeBuoy size={18} strokeWidth={2.2} />
              </span>
              <span className="portal-brand-copy">
                <strong>Help Desk con IA</strong>
                <span>{usuario.rol === 'solicitante' ? 'Portal Solicitante' : 'Mesa de Agente'}</span>
              </span>
            </button>
          </div>

          <nav className="topnav-modules" aria-label="Módulos del espacio de trabajo">
            {typeof onOpenPortal === 'function' && (
              <button
                type="button"
                className="topnav-module-btn"
                onClick={onOpenPortal}
              >
                <Home size={15} aria-hidden="true" />
                <span>Inicio</span>
              </button>
            )}
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`topnav-module-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge !== null && (
                    <span className="sidebar-nav-badge">{item.badge}</span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="topbar-right">
            {usuario.rol === 'agente' && onOpenAiSettings ? (
              <button
                type="button"
                className={`topbar-ai-pill ${isGeminiActive ? 'is-gemini' : 'is-local'}`}
                onClick={onOpenAiSettings}
                aria-label={
                  isGeminiActive
                    ? `Configurar Gemini (${aiConfig.model})`
                    : 'Configurar proveedor de IA local o Gemini'
                }
                title="Configurar proveedor y API Key de Gemini"
              >
                {isGeminiActive ? (
                  <Sparkles size={14} aria-hidden="true" />
                ) : (
                  <Cpu size={14} aria-hidden="true" />
                )}
                <span>
                  {isGeminiActive ? `Gemini · ${aiConfig.model}` : 'IA Local'}
                </span>
              </button>
            ) : (
              <span className={`topbar-ai-pill ${isGeminiActive ? 'is-gemini' : 'is-local'}`}>
                {isGeminiActive ? (
                  <Sparkles size={14} aria-hidden="true" />
                ) : (
                  <Cpu size={14} aria-hidden="true" />
                )}
                <span>{isGeminiActive ? 'Gemini activo' : 'IA local'}</span>
              </span>
            )}

            {typeof onToggleAssistant === 'function' && (
              <button
                type="button"
                className={`topbar-assistant-btn ${assistantOpen ? 'is-active' : ''}`}
                onClick={onToggleAssistant}
                aria-pressed={assistantOpen}
                aria-label={assistantOpen ? 'Ocultar panel de asistente' : 'Mostrar panel de asistente'}
                title="Panel asistente de tickets"
              >
                <MessageSquare size={15} aria-hidden="true" />
                <span className="topbar-btn-text">Asistente</span>
              </button>
            )}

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

            <div className="topbar-user-chip" aria-label="Usuario en sesión">
              <span className="topbar-user-avatar" aria-hidden="true">
                {getInitials(usuario.nombre)}
              </span>
              <span className="topbar-user-name">{usuario.nombre}</span>
            </div>

            <button
              type="button"
              className="topbar-logout-btn"
              onClick={onLogout}
              aria-label="Cerrar sesión"
              title="Cerrar sesión"
            >
              <LogOut size={15} aria-hidden="true" />
              <span className="topbar-btn-text">Salir</span>
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <nav id="workspace-mobile-nav" className="workspace-mobile-drawer" aria-label="Módulos en móvil">
            {typeof onOpenPortal === 'function' && (
              <button
                type="button"
                className="topnav-module-btn"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenPortal();
                }}
              >
                <Home size={16} aria-hidden="true" />
                <span>Portada principal</span>
              </button>
            )}
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`topnav-module-btn ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleNavClick(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && item.badge !== null && (
                    <span className="sidebar-nav-badge">{item.badge}</span>
                  )}
                </button>
              );
            })}
            <button
              type="button"
              className="btn-sidebar-logout"
              onClick={() => {
                setMobileMenuOpen(false);
                onLogout();
              }}
            >
              <LogOut size={16} aria-hidden="true" />
              <span>Cerrar sesión ({usuario.nombre})</span>
            </button>
          </nav>
        )}

        <div className="topbar-scroll-track" aria-hidden="true">
          <div ref={progressRef} className="topbar-scroll-progress" />
        </div>
      </header>

      <div className="workspace-main-column">
        <div className="workspace-page-banner">
          <div className="workspace-page-banner-inner">
            <div>
              <h1 className="workspace-banner-title">{pageTitle}</h1>
              {pageSubtitle && <p className="workspace-banner-sub">{pageSubtitle}</p>}
            </div>
            <div className="workspace-banner-role">
              <span>{usuario.nombre}</span>
              <span className="workspace-role-pill">
                {usuario.rol === 'solicitante' ? 'Solicitante' : 'Agente de soporte'}
              </span>
            </div>
          </div>
        </div>

        <div className={`workspace-body-grid ${assistantOpen && rightPanel ? 'has-assistant' : ''}`}>
          <main className="workspace-content" role="main">
            {children}
          </main>

          {rightPanel && assistantOpen && (
            <>
              <div
                className="assistant-drawer-backdrop"
                onClick={onToggleAssistant}
                aria-hidden="true"
              />
              <div className="workspace-assistant-slot">{rightPanel}</div>
            </>
          )}
        </div>

        <footer className="site-footer" role="contentinfo">
          <p>Mesa de Ayuda con IA · Formación Equipo 5 · Node.js, Express, React y PostgreSQL</p>
        </footer>
      </div>
    </div>
  );
}
