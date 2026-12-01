import React, { useState, useRef } from 'react';
import {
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

  const handleNavClick = (id) => {
    onSelectNav(id);
    setMobileMenuOpen(false);
  };

  const isGeminiActive = aiConfig?.provider === 'gemini' && aiConfig?.hasApiKey;
  const isDark = theme === 'dark';

  return (
    <div ref={scopeRef} className="workspace-shell">
      {mobileMenuOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileMenuOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`app-sidebar ${mobileMenuOpen ? 'is-open' : ''}`}
        aria-label="Navegación principal"
      >
        <div className="sidebar-brand">
          <div className="sidebar-brand-mark" aria-hidden="true">
            <LifeBuoy size={20} strokeWidth={2.2} />
          </div>
          <div className="sidebar-brand-text">
            <span className="sidebar-brand-title">Help Desk</span>
            <span className="sidebar-brand-sub">Equipo 5 · Mesa IA</span>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Cerrar menú lateral"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-section-label">Espacio de trabajo</div>
        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`sidebar-nav-item ${isActive ? 'is-active' : ''}`}
                onClick={() => handleNavClick(item.id)}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="sidebar-nav-icon" aria-hidden="true">
                  <Icon size={18} strokeWidth={2} />
                </span>
                <span className="sidebar-nav-label">{item.label}</span>
                {item.badge !== undefined && item.badge !== null && (
                  <span className="sidebar-nav-badge">{item.badge}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-ai-card" data-status={isGeminiActive ? 'gemini' : 'local'}>
          <div className="sidebar-ai-row">
            <span className="sidebar-ai-dot" aria-hidden="true" />
            <span className="sidebar-ai-title">
              {isGeminiActive ? 'Gemini conectado' : 'Modo local activo'}
            </span>
          </div>
          <p className="sidebar-ai-desc">
            {isGeminiActive
              ? `Modelo ${aiConfig.model} listo para sugerencias.`
              : 'Heurística determinista sin clave externa.'}
          </p>
          {usuario.rol === 'agente' && onOpenAiSettings && (
            <button
              type="button"
              className="sidebar-ai-link"
              onClick={() => {
                onOpenAiSettings();
                setMobileMenuOpen(false);
              }}
            >
              Configurar API Key
            </button>
          )}
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar" aria-hidden="true">
              {getInitials(usuario.nombre)}
            </div>
            <div className="sidebar-user-meta">
              <p className="sidebar-user-name">{usuario.nombre}</p>
              <p className="sidebar-user-role">
                {usuario.rol === 'solicitante' ? 'Solicitante' : 'Agente de soporte'}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn-sidebar-logout"
            onClick={onLogout}
          >
            <LogOut size={16} aria-hidden="true" />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <div className="workspace-main-column">
        <header ref={topbarRef} className="floating-topbar" role="banner">
          <div className="floating-topbar-inner">
            <div className="topbar-left">
              <button
                type="button"
                className="topbar-menu-btn"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Abrir menú lateral"
              >
                <Menu size={20} />
              </button>
              <div className="topbar-titles">
                <h1 className="topbar-title">{pageTitle}</h1>
                {pageSubtitle && <p className="topbar-subtitle">{pageSubtitle}</p>}
              </div>
            </div>

            <div className="topbar-right">
              {usuario.rol === 'agente' && onOpenAiSettings ? (
                <button
                  type="button"
                  className={`topbar-ai-pill ${isGeminiActive ? 'is-gemini' : 'is-local'}`}
                  onClick={onOpenAiSettings}
                  title="Configurar proveedor y API Key de Gemini"
                >
                  {isGeminiActive ? (
                    <Sparkles size={14} aria-hidden="true" />
                  ) : (
                    <Cpu size={14} aria-hidden="true" />
                  )}
                  <span>
                    {isGeminiActive ? `Gemini · ${aiConfig.model}` : 'IA Local · Configurar'}
                  </span>
                </button>
              ) : (
                <span className={`topbar-ai-pill ${isGeminiActive ? 'is-gemini' : 'is-local'}`}>
                  {isGeminiActive ? (
                    <Sparkles size={14} aria-hidden="true" />
                  ) : (
                    <Cpu size={14} aria-hidden="true" />
                  )}
                  <span>{isGeminiActive ? 'Asistente Gemini activo' : 'Clasificación local'}</span>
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
            </div>
          </div>
          <div className="topbar-scroll-track" aria-hidden="true">
            <div ref={progressRef} className="topbar-scroll-progress" />
          </div>
        </header>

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
          <p>Mesa de Ayuda con IA · Formación Equipo 5 · Node.js, Express y React</p>
        </footer>
      </div>
    </div>
  );
}
