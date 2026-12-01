import React, { useState, useEffect } from 'react';
import {
  X,
  AlertTriangle,
  CheckCircle2,
  Hand,
  CheckCheck,
  Info,
} from 'lucide-react';
import { StatusBadge, CategoryBadge } from '../../shared/ui/Badge.jsx';
import { TicketTimeline } from '../../shared/ui/TicketTimeline.jsx';
import { TicketStepProgress } from '../../shared/ui/TicketWorkflowGuide.jsx';
import { CategorySuggestionPanel } from '../ai/CategorySuggestionPanel.jsx';

export function AgenteTicketModal({
  ticket,
  usuario,
  eventos,
  loadingDetail,
  actionMessage,
  isTaking,
  isResolving,
  isSavingCategory,
  loadingSuggestion,
  selectedCategory,
  aiSuggestion,
  onSelectCategory,
  onTakeTicket,
  onRequestSuggestion,
  onConfirmCategory,
  onResolveTicket,
  onClose,
}) {
  const [confirmResolve, setConfirmResolve] = useState(false);

  useEffect(() => {
    setConfirmResolve(false);
  }, [ticket?.id, ticket?.estado]);

  useEffect(() => {
    if (!ticket) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ticket, onClose]);

  if (!ticket) return null;

  const isAssignedToMe = ticket.agente_id === usuario.id;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-agent-ticket"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-content">
        <div className="modal-header">
          <div>
            <span id="modal-agent-ticket" className="modal-ticket-num">
              {ticket.numero}
            </span>
            <div className="modal-badges-row">
              <StatusBadge estado={ticket.estado} />
              <CategoryBadge categoria={ticket.categoria} />
            </div>
          </div>
          <button
            type="button"
            className="btn-secondary btn-sm btn-with-icon"
            onClick={onClose}
            aria-label="Cerrar ventana"
          >
            <X size={15} aria-hidden="true" />
            <span>Cerrar</span>
          </button>
        </div>

        {loadingDetail ? (
          <p role="status" className="form-hint">Cargando detalles...</p>
        ) : (
          <div>
            <TicketStepProgress estado={ticket.estado} />
            {actionMessage && (
              <div
                className={`alert ${actionMessage.type === 'error' ? 'alert-error' : 'alert-success'}`}
                role={actionMessage.type === 'error' ? 'alert' : 'status'}
              >
                {actionMessage.type === 'error' ? (
                  <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
                ) : (
                  <CheckCircle2 size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
                )}
                <span>{actionMessage.text}</span>
              </div>
            )}

            <div style={{ marginBottom: '1.25rem' }}>
              <h3 className="modal-ticket-title">{ticket.asunto}</h3>
              <p className="form-hint" style={{ marginBottom: '0.75rem' }}>
                Solicitado por: <strong>{ticket.solicitante_nombre}</strong> ({ticket.solicitante_email})
              </p>
              <p className="modal-ticket-desc">{ticket.descripcion}</p>
            </div>

            <div className="modal-action-panel">
              <h4 className="modal-panel-title">Acciones de atención</h4>

              {ticket.estado === 'abierto' && (
                <div>
                  <p className="card-description" style={{ marginBottom: '0.75rem' }}>
                    Este ticket se encuentra en la cola general. Puede tomarlo para iniciar su atención.
                  </p>
                  <button
                    type="button"
                    className="btn-primary btn-with-icon"
                    onClick={onTakeTicket}
                    disabled={isTaking}
                  >
                    <Hand size={16} aria-hidden="true" />
                    <span>{isTaking ? 'Asignando ticket...' : 'Tomar ticket para atención'}</span>
                  </button>
                </div>
              )}

              {ticket.estado === 'en_atencion' && isAssignedToMe && (
                <div className="form-col">
                  <p className="assigned-status-line">
                    <CheckCircle2 size={16} aria-hidden="true" />
                    <span>Ticket asignado a su cargo para atención.</span>
                  </p>

                  <CategorySuggestionPanel
                    selectedCategory={selectedCategory}
                    onSelectCategory={onSelectCategory}
                    onRequestSuggestion={onRequestSuggestion}
                    onConfirmCategory={onConfirmCategory}
                    loadingSuggestion={loadingSuggestion}
                    isSavingCategory={isSavingCategory}
                    aiSuggestion={aiSuggestion}
                  />

                  <div className="resolve-section">
                    <p className="form-hint" style={{ marginBottom: '0.625rem' }}>
                      Una vez concluido el soporte técnico, marque el ticket como resuelto para cerrar su flujo.
                    </p>
                    {!confirmResolve ? (
                      <button
                        type="button"
                        className="btn-success btn-with-icon"
                        onClick={() => setConfirmResolve(true)}
                        disabled={isResolving}
                      >
                        <CheckCheck size={16} aria-hidden="true" />
                        <span>Marcar ticket como Resuelto</span>
                      </button>
                    ) : (
                      <div className="inline-confirm-box" role="alertdialog" aria-label="Confirmar resolución del ticket">
                        <span>¿Desea marcar este ticket como resuelto?</span>
                        <div className="inline-confirm-actions">
                          <button
                            type="button"
                            className="btn-success btn-sm"
                            onClick={onResolveTicket}
                            disabled={isResolving}
                          >
                            {isResolving ? 'Resolviendo...' : 'Confirmar resolución'}
                          </button>
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={() => setConfirmResolve(false)}
                            disabled={isResolving}
                          >
                            Volver
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {ticket.estado === 'en_atencion' && !isAssignedToMe && (
                <div className="alert alert-info" role="status" style={{ marginBottom: 0 }}>
                  <Info size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
                  <span>
                    Ticket actualmente en atención por el agente:{' '}
                    <strong>{ticket.agente_nombre || `ID ${ticket.agente_id}`}</strong>. Solo el agente asignado puede categorizar o resolver.
                  </span>
                </div>
              )}

              {(ticket.estado === 'resuelto' || ticket.estado === 'cancelado') && (
                <p className="form-hint">
                  Este ticket finalizó su ciclo en estado <strong>{ticket.estado}</strong> y no admite acciones operativas adicionales.
                </p>
              )}
            </div>

            <TicketTimeline eventos={eventos} title="Historial de trazabilidad y eventos" />
          </div>
        )}
      </div>
    </div>
  );
}
