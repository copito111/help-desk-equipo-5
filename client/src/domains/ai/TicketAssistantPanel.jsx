import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Sparkles,
  Cpu,
  X,
  Send,
  Ticket,
  Layers,
  Loader2,
} from 'lucide-react';
import { aiApi } from './ai.api.js';

const QUICK_ACTIONS_BY_ROLE = {
  solicitante: [
    {
      label: 'Ayuda con el flujo',
      prompt: '¿Cómo funciona el flujo de estados de mi ticket y qué puedo hacer en cada paso?',
    },
    {
      label: 'Redactar mejor un ticket',
      prompt: 'Ayúdame a redactar mejor el asunto y descripción de un ticket para que lo atiendan más rápido.',
    },
    {
      label: 'Diagnóstico rápido',
      prompt: 'Dame pasos de diagnóstico rápido antes de escalar este incidente.',
    },
  ],
  agente: [
    {
      label: 'Resumir cola en local',
      prompt: 'Resume el estado actual de la cola de tickets y dime qué debería priorizar.',
      localOnly: true,
    },
    {
      label: 'Diagnóstico rápido',
      prompt: 'Sugiere un diagnóstico rápido y posible categoría para el contexto actual.',
    },
    {
      label: 'Ayuda con el flujo',
      prompt: 'Recuérdame los pasos operativos del agente: tomar ticket, categorizar con IA y resolver.',
    },
  ],
};

function renderFormattedText(text) {
  return String(text || '')
    .split('\n')
    .map((line, lineIdx) => {
      const tokens = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
      return (
        <React.Fragment key={lineIdx}>
          {lineIdx > 0 && <br />}
          {tokens.map((part, idx) => {
            if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
              return <strong key={idx}>{part.slice(2, -2)}</strong>;
            }
            if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
              return <code key={idx}>{part.slice(1, -1)}</code>;
            }
            return <React.Fragment key={idx}>{part}</React.Fragment>;
          })}
        </React.Fragment>
      );
    });
}

function createWelcomeMessage(rol) {
  const isAgente = rol === 'agente';
  return {
    id: 'welcome',
    role: 'assistant',
    origin: 'local',
    text: isAgente
      ? 'Hola. Soy tu Asistente de Tickets. Puedo ayudarte a priorizar la cola, analizar un ticket seleccionado, sugerir diagnósticos rápidos o aclarar el flujo operativo.'
      : 'Hola. Soy tu Asistente de Tickets. Puedo ayudarte a redactar solicitudes más claras, revisar en qué etapa está tu ticket o sugerir verificaciones rápidas.',
    suggestions: isAgente
      ? ['Resumir cola en local', 'Diagnóstico rápido']
      : ['Redactar mejor un ticket', 'Ayuda con el flujo'],
  };
}

function getContextLabel(selectedTicket, activeView, queueSummary) {
  if (selectedTicket?.numero) {
    return `Contexto: ${selectedTicket.numero}`;
  }
  if (activeView === 'nueva') {
    return 'Contexto: Nueva solicitud';
  }
  if (activeView === 'mis_tickets') {
    return 'Contexto: Mis solicitudes';
  }
  if (activeView === 'ia') {
    return 'Contexto: Configuración IA';
  }
  if (queueSummary && typeof queueSummary.total === 'number') {
    return `Contexto: Cola (${queueSummary.total})`;
  }
  return 'Contexto: Cola general';
}

export function TicketAssistantPanel({
  usuario,
  aiConfig,
  selectedTicket,
  queueSummary,
  activeView,
  isOpen = true,
  onClose,
}) {
  const rol = usuario?.rol || 'solicitante';
  const [messages, setMessages] = useState(() => [createWelcomeMessage(rol)]);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [includeTicket, setIncludeTicket] = useState(false);
  const messagesEndRef = useRef(null);
  const isGeminiActive = aiConfig?.provider === 'gemini' && Boolean(aiConfig?.hasApiKey);
  const ticketId = selectedTicket?.id;

  useEffect(() => {
    setMessages([createWelcomeMessage(rol)]);
  }, [rol]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: 'smooth' });
  }, [messages, isSending]);

  useEffect(() => {
    setIncludeTicket(false);
  }, [ticketId, isGeminiActive, isOpen]);

  if (!isOpen) return null;

  const quickActions = QUICK_ACTIONS_BY_ROLE[rol] || QUICK_ACTIONS_BY_ROLE.solicitante;
  const contextLabel = getContextLabel(selectedTicket, activeView, queueSummary);

  const sendMessage = async (rawText, { localOnly = false } = {}) => {
    const trimmed = String(rawText || '').trim();
    if (!trimmed || isSending) return;

    const userMsg = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      role: 'user',
      text: trimmed,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsSending(true);
    const useGemini = isGeminiActive && !localOnly;
    const includeTicketContext = useGemini && includeTicket && Boolean(selectedTicket);
    setIncludeTicket(false);

    try {
      const data = await aiApi.askAssistant({
        message: trimmed,
        useGemini,
        includeTicketContext,
        context: useGemini ? {
          ticket: includeTicketContext ? {
            estado: selectedTicket.estado,
            categoria: selectedTicket.categoria,
          } : null,
        } : {
          activeView,
          queueSummary,
          ticket: selectedTicket
            ? {
                numero: selectedTicket.numero,
                asunto: selectedTicket.asunto,
                descripcion: selectedTicket.descripcion,
                estado: selectedTicket.estado,
                categoria: selectedTicket.categoria,
              }
            : null,
        },
      });

      const replyText =
        data?.reply ||
        data?.respuesta ||
        data?.message ||
        data?.mensaje ||
        'Consulta procesada correctamente.';
      const rawOrigin = data?.origin || data?.origen;
      const origin = rawOrigin === 'gemini' ? 'gemini' : 'local';
      const suggestions = Array.isArray(data?.suggestions)
        ? data.suggestions
        : Array.isArray(data?.sugerencias)
        ? data.sugerencias
        : [];

      setMessages((prev) => [
        ...prev,
        {
          id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          role: 'assistant',
          text: replyText,
          origin,
          fallbackNote: data?.fallbackNote,
          suggestions,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: 'assistant',
          origin: 'error',
          text: err?.message || 'No fue posible consultar el asistente en este momento.',
          suggestions: ['Ayuda con el flujo'],
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(inputValue);
  };

  return (
    <aside
      className="assistant-panel"
      aria-label="Asistente de Tickets"
      style={{
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden',
        height: '100%',
        minHeight: '420px',
      }}
    >
      <header
        className="assistant-panel-header"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.5rem',
          padding: '0.875rem 1rem',
          borderBottom: '1px solid var(--color-border)',
          backgroundColor: 'var(--color-surface-subtle)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0 }}>
          <span
            aria-hidden="true"
            style={{
              width: '30px',
              height: '30px',
              borderRadius: '9px',
              backgroundColor: 'var(--color-accent-soft)',
              color: 'var(--color-accent)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Bot size={17} />
          </span>
          <div style={{ minWidth: 0 }}>
            <h2
              style={{
                fontSize: '0.9375rem',
                fontWeight: 700,
                color: 'var(--color-primary)',
                lineHeight: 1.2,
              }}
            >
              Asistente de Tickets
            </h2>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0 }}>
          <span
            className={`status-pill-badge ${isGeminiActive ? 'is-gemini' : ''}`}
            style={{ gap: '0.3rem', padding: '0.2rem 0.55rem', fontSize: '0.7rem' }}
          >
            {isGeminiActive ? (
              <Sparkles size={12} aria-hidden="true" />
            ) : (
              <Cpu size={12} aria-hidden="true" />
            )}
            <span>{isGeminiActive ? 'Gemini' : 'Local'}</span>
          </span>

          {typeof onClose === 'function' && (
            <button
              type="button"
              className="btn-secondary btn-sm"
              onClick={onClose}
              aria-label="Cerrar asistente"
              style={{ minHeight: '30px', padding: '0.25rem 0.45rem' }}
            >
              <X size={15} aria-hidden="true" />
            </button>
          )}
        </div>
      </header>

      <div
        className="assistant-context-bar"
        style={{
          padding: '0.5rem 1rem',
          borderBottom: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.4rem',
          flexWrap: 'wrap',
        }}
      >
        <span
          className="assistant-context-chip badge badge-category"
          title={selectedTicket?.asunto || contextLabel}
        >
          {selectedTicket?.numero ? (
            <Ticket size={12} aria-hidden="true" />
          ) : (
            <Layers size={12} aria-hidden="true" />
          )}
          <span>{contextLabel}</span>
        </span>
        {selectedTicket?.estado && (
          <span className={`badge badge-${selectedTicket.estado}`}>
            {selectedTicket.estado === 'en_atencion'
              ? 'En atención'
              : selectedTicket.estado.charAt(0).toUpperCase() + selectedTicket.estado.slice(1)}
          </span>
        )}
      </div>

      <div
        className="assistant-messages"
        role="log"
        aria-live="polite"
        aria-label="Mensajes del asistente"
        style={{
          flex: 1,
          overflowY: 'auto',
          padding: '0.875rem 1rem',
          display: 'flex',
          flexDirection: 'column',
          gap: '0.75rem',
        }}
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`assistant-message ${isUser ? 'is-user' : 'is-assistant'}`}
              style={{
                alignSelf: isUser ? 'flex-end' : 'flex-start',
                maxWidth: '90%',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.35rem',
              }}
            >
              <div
                style={{
                  padding: '0.625rem 0.8rem',
                  borderRadius: '12px',
                  fontSize: '0.84375rem',
                  lineHeight: 1.45,
                  whiteSpace: 'pre-wrap',
                  backgroundColor: isUser
                    ? 'var(--color-accent)'
                    : msg.origin === 'error'
                    ? 'var(--color-error-bg)'
                    : 'var(--color-surface-subtle)',
                  color: isUser
                    ? '#ffffff'
                    : msg.origin === 'error'
                    ? 'var(--color-error)'
                    : 'var(--color-text-main)',
                  border: isUser
                    ? '1px solid transparent'
                    : '1px solid var(--color-border)',
                }}
              >
                {!isUser && msg.origin && msg.origin !== 'error' && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      marginBottom: '0.3rem',
                    }}
                  >
                    <span
                      className="ai-suggestion-origin"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.25rem',
                        fontSize: '0.6875rem',
                        fontWeight: 700,
                      }}
                    >
                      {msg.origin === 'gemini' ? (
                        <Sparkles size={11} aria-hidden="true" />
                      ) : (
                        <Cpu size={11} aria-hidden="true" />
                      )}
                      <span>{msg.origin === 'gemini' ? 'Gemini' : 'Asistente local'}</span>
                    </span>
                  </div>
                )}
                <p>{isUser ? msg.text : renderFormattedText(msg.text)}</p>
                {msg.fallbackNote && <p className="form-hint">{msg.fallbackNote}</p>}
              </div>

              {!isUser && Array.isArray(msg.suggestions) && msg.suggestions.length > 0 && (
                <div
                  className="assistant-followups"
                  style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}
                >
                  {msg.suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => {
                        const action = quickActions.find(({ label }) => label === suggestion);
                        sendMessage(action?.prompt || suggestion, { localOnly: action?.localOnly });
                      }}
                      disabled={isSending}
                      style={{
                        minHeight: '28px',
                        padding: '0.2rem 0.55rem',
                        fontSize: '0.75rem',
                        borderRadius: '9999px',
                      }}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {isSending && (
          <div
            className="assistant-loading"
            style={{
              alignSelf: 'flex-start',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.45rem 0.75rem',
              borderRadius: '10px',
              backgroundColor: 'var(--color-surface-subtle)',
              border: '1px solid var(--color-border)',
              fontSize: '0.78125rem',
              color: 'var(--color-text-muted)',
            }}
          >
            <Loader2 size={14} className="spin-icon" aria-hidden="true" />
            <span>Analizando consulta...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div
        className="assistant-quick-actions"
        style={{
          padding: '0.5rem 1rem',
          borderTop: '1px solid var(--color-border)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '0.375rem',
          backgroundColor: 'var(--color-surface-subtle)',
        }}
      >
        {quickActions.map((action) => (
          <button
            key={action.label}
            type="button"
            className="btn-secondary btn-sm"
            onClick={() => sendMessage(action.prompt, { localOnly: action.localOnly })}
            disabled={isSending}
            style={{
              minHeight: '30px',
              padding: '0.25rem 0.6rem',
              fontSize: '0.75rem',
              borderRadius: '9999px',
            }}
          >
            {action.label}
          </button>
        ))}
      </div>

      {isGeminiActive && (
        <div className="assistant-sharing" id="assistant-sharing-note">
          <p>Gemini recibe el mensaje que envíes y tu rol. Usa datos ficticios.</p>
          {selectedTicket && (
            <label>
              <input
                type="checkbox"
                checked={includeTicket}
                onChange={(event) => setIncludeTicket(event.target.checked)}
                disabled={isSending}
              />
              Incluir estado y categoría del ticket en este envío
            </label>
          )}
        </div>
      )}

      <form
        className="assistant-input-form"
        onSubmit={handleSubmit}
        style={{
          padding: '0.75rem 1rem',
          borderTop: '1px solid var(--color-border)',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          backgroundColor: 'var(--color-surface)',
        }}
      >
        <label htmlFor="assistant-message-input" className="form-hint" style={{ position: 'absolute', width: '1px', height: '1px', overflow: 'hidden', clipPath: 'inset(50%)' }}>
          Escribe tu consulta para el asistente
        </label>
        <input
          id="assistant-message-input"
          type="text"
          aria-describedby={isGeminiActive ? 'assistant-sharing-note' : undefined}
          className="form-input"
          placeholder="Pregunta sobre tickets, flujo o diagnóstico..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          disabled={isSending}
          maxLength={600}
          style={{ minHeight: '38px', fontSize: '0.875rem' }}
        />
        <button
          type="submit"
          className="btn-primary btn-sm btn-with-icon"
          disabled={isSending || !inputValue.trim()}
          aria-label="Enviar mensaje"
          style={{ minHeight: '38px', flexShrink: 0 }}
        >
          <Send size={15} aria-hidden="true" />
          <span>Enviar</span>
        </button>
      </form>
    </aside>
  );
}
