import React, { useState, useEffect, useRef } from 'react';
import {
  Inbox,
  PlusCircle,
  Sparkles,
  ListChecks,
} from 'lucide-react';
import { setUnauthorizedHandler } from './shared/api/httpClient.js';
import { useTheme } from './shared/hooks/useTheme.js';
import { authApi } from './domains/auth/auth.api.js';
import { aiApi } from './domains/ai/ai.api.js';
import { TicketAssistantPanel } from './domains/ai/TicketAssistantPanel.jsx';
import { LandingView } from './domains/portal/LandingView.jsx';
import { LoginView } from './domains/auth/LoginView.jsx';
import { SolicitanteView } from './domains/tickets/SolicitanteView.jsx';
import { AgenteView } from './domains/tickets/AgenteView.jsx';
import { WorkspaceShell } from './shared/ui/WorkspaceShell.jsx';

export function App() {
  const { theme, toggleTheme } = useTheme();
  const [usuario, setUsuario] = useState(null);
  const [publicScreen, setPublicScreen] = useState('portal');
  const [showPortalWhileAuthed, setShowPortalWhileAuthed] = useState(false);
  const [loadingSession, setLoadingSession] = useState(true);
  const [aiConfig, setAiConfig] = useState(null);
  const [activeNav, setActiveNav] = useState('cola');
  const [openTicketCount, setOpenTicketCount] = useState(null);
  const [revealKey, setRevealKey] = useState('');
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [contextTicket, setContextTicket] = useState(null);
  const [queueSummary, setQueueSummary] = useState(null);
  const hasSessionRef = useRef(false);

  useEffect(() => {
    hasSessionRef.current = Boolean(usuario);
  }, [usuario]);

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [publicScreen, showPortalWhileAuthed, usuario]);

  useEffect(() => {
    let active = true;

    setUnauthorizedHandler(() => {
      if (!active) return;
      const hadSession = hasSessionRef.current;
      hasSessionRef.current = false;
      setUsuario(null);
      setAiConfig(null);
      setOpenTicketCount(null);
      setAssistantOpen(false);
      setContextTicket(null);
      setQueueSummary(null);
      setShowPortalWhileAuthed(false);
      if (hadSession) {
        setPublicScreen('login');
      }
    });

    const checkCurrentSession = async () => {
      try {
        const data = await authApi.getMe();
        if (active && data?.usuario) {
          hasSessionRef.current = true;
          setUsuario(data.usuario);
          setActiveNav(data.usuario.rol === 'solicitante' ? 'nueva' : 'cola');
        }
      } catch {
        if (active) {
          hasSessionRef.current = false;
          setUsuario(null);
        }
      } finally {
        if (active) {
          setLoadingSession(false);
        }
      }
    };

    checkCurrentSession();

    return () => {
      active = false;
      setUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    if (!usuario) return;

    let active = true;
    aiApi
      .getConfig()
      .then((data) => {
        if (active && data?.config) {
          setAiConfig(data.config);
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [usuario]);

  const handleLoginSuccess = (loggedUser) => {
    hasSessionRef.current = true;
    setUsuario(loggedUser);
    setShowPortalWhileAuthed(false);
    setAssistantOpen(false);
    setActiveNav(loggedUser.rol === 'solicitante' ? 'nueva' : 'cola');
  };

  const handleLogout = async () => {
    try {
      await authApi.logout();
    } catch (err) {
      console.warn('Error en cierre de sesión:', err.message);
    } finally {
      hasSessionRef.current = false;
      setUsuario(null);
      setAiConfig(null);
      setOpenTicketCount(null);
      setAssistantOpen(false);
      setContextTicket(null);
      setQueueSummary(null);
      setShowPortalWhileAuthed(false);
      setPublicScreen('login');
    }
  };

  if (loadingSession) {
    return (
      <div className="session-loading-screen" role="status">
        <div className="session-loading-card">
          <span className="loading-spinner" aria-hidden="true" />
          <p className="form-hint" style={{ fontSize: '0.9375rem' }}>Comprobando sesión activa...</p>
        </div>
      </div>
    );
  }

  if (!usuario) {
    if (publicScreen === 'login' || publicScreen === 'register') {
      return (
        <LoginView
          initialMode={publicScreen === 'register' ? 'register' : 'login'}
          onLoginSuccess={handleLoginSuccess}
          onBackToPortal={() => setPublicScreen('portal')}
          theme={theme}
          onToggleTheme={toggleTheme}
        />
      );
    }

    return (
      <LandingView
        usuario={null}
        onGoToLogin={() => setPublicScreen('login')}
        onGoToRegister={() => setPublicScreen('register')}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  if (showPortalWhileAuthed) {
    return (
      <LandingView
        usuario={usuario}
        onGoToWorkspace={() => setShowPortalWhileAuthed(false)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  const isSolicitante = usuario.rol === 'solicitante';
  const isAgente = usuario.rol === 'agente';

  const navItems = isSolicitante
    ? [
        { id: 'nueva', label: 'Nueva solicitud', icon: PlusCircle },
        { id: 'mis_tickets', label: 'Mis solicitudes', icon: ListChecks },
      ]
    : isAgente
    ? [
        {
          id: 'cola',
          label: 'Cola de tickets',
          icon: Inbox,
          badge: openTicketCount > 0 ? openTicketCount : null,
        },
        { id: 'ia', label: 'Asistente Gemini IA', icon: Sparkles },
      ]
    : [];

  const pageMeta = isSolicitante
    ? activeNav === 'mis_tickets'
      ? {
          title: 'Mis solicitudes',
          subtitle: 'Consulta el estado, edita solicitudes abiertas o revisa su historial cronológico',
        }
      : {
          title: 'Nueva solicitud',
          subtitle: 'Registra un incidente técnico y obtén tu referencia HD-XXXX al instante',
        }
    : activeNav === 'ia'
    ? {
        title: 'Asistente Gemini IA',
        subtitle: 'Administra tu API Key y modelo de clasificación desde la interfaz',
      }
    : {
        title: 'Cola de atención',
        subtitle: 'Toma tickets abiertos, confirma categorías con IA y registra la resolución',
      };

  const assistantPanel = (
    <TicketAssistantPanel
      usuario={usuario}
      aiConfig={aiConfig}
      selectedTicket={contextTicket}
      queueSummary={queueSummary}
      activeView={activeNav}
      isOpen={assistantOpen}
      onClose={() => setAssistantOpen(false)}
    />
  );

  return (
    <WorkspaceShell
      usuario={usuario}
      navItems={navItems}
      activeNav={activeNav}
      onSelectNav={setActiveNav}
      onOpenPortal={() => setShowPortalWhileAuthed(true)}
      pageTitle={pageMeta.title}
      pageSubtitle={pageMeta.subtitle}
      aiConfig={aiConfig}
      onOpenAiSettings={isAgente ? () => setActiveNav('ia') : undefined}
      onLogout={handleLogout}
      revealKey={revealKey}
      theme={theme}
      onToggleTheme={toggleTheme}
      assistantOpen={assistantOpen}
      onToggleAssistant={() => setAssistantOpen((prev) => !prev)}
      rightPanel={assistantPanel}
    >
      {isSolicitante ? (
        <SolicitanteView
          activeTab={activeNav}
          onTabChange={setActiveNav}
          onContentReady={setRevealKey}
          onContextTicketChange={setContextTicket}
          onQueueSummaryChange={setQueueSummary}
        />
      ) : isAgente ? (
        <AgenteView
          usuario={usuario}
          activeNav={activeNav}
          aiConfig={aiConfig}
          onConfigUpdated={setAiConfig}
          onContentReady={setRevealKey}
          onOpenCountChange={setOpenTicketCount}
          onContextTicketChange={setContextTicket}
          onQueueSummaryChange={setQueueSummary}
        />
      ) : (
        <div className="alert alert-error" role="alert">
          <span>Rol de usuario desconocido o no autorizado.</span>
        </div>
      )}
    </WorkspaceShell>
  );
}
