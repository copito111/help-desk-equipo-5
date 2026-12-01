import React, { useState, useEffect } from 'react';
import { X, Pencil, Trash2, Info, Save } from 'lucide-react';
import { StatusBadge, CategoryBadge } from '../../shared/ui/Badge.jsx';
import { TicketTimeline } from '../../shared/ui/TicketTimeline.jsx';
import { TicketStepProgress } from '../../shared/ui/TicketWorkflowGuide.jsx';

export function SolicitanteTicketModal({
  ticket,
  eventos,
  loadingDetail,
  isEditing,
  editAsunto,
  editDescripcion,
  editErrors,
  isUpdating,
  isCancelling,
  actionError,
  onChangeEditAsunto,
  onChangeEditDescripcion,
  onStartEdit,
  onCancelEdit,
  onSubmitUpdate,
  onCancelTicket,
  onClose,
}) {
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    setConfirmCancel(false);
  }, [ticket?.id]);

  useEffect(() => {
    if (!ticket) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [ticket, onClose]);

  if (!ticket) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-ticket-num"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-content">
        <div className="modal-header">
          <div>
            <span id="modal-ticket-num" className="modal-ticket-num">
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
            aria-label="Cerrar detalle"
          >
            <X size={15} aria-hidden="true" />
            <span>Cerrar</span>
          </button>
        </div>

        {loadingDetail ? (
          <p role="status" className="form-hint">Cargando información del ticket...</p>
        ) : (
          <div>
            <TicketStepProgress estado={ticket.estado} />
            {actionError && (
              <div className="alert alert-error" role="alert">
                <span>{actionError}</span>
              </div>
            )}

            {isEditing ? (
              <form onSubmit={onSubmitUpdate} className="form-col" style={{ marginBottom: '1.5rem' }}>
                <h3 className="modal-subheading">Editar solicitud abierta</h3>
                <div className="form-group">
                  <label htmlFor="edit-asunto" className="form-label">Asunto</label>
                  <input
                    id="edit-asunto"
                    type="text"
                    className="form-input"
                    value={editAsunto}
                    onChange={(e) => onChangeEditAsunto(e.target.value)}
                    maxLength={120}
                    disabled={isUpdating}
                  />
                  {editErrors.asunto && <span className="form-error" role="alert">{editErrors.asunto}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="edit-desc" className="form-label">Descripción</label>
                  <textarea
                    id="edit-desc"
                    rows={4}
                    className="form-textarea"
                    value={editDescripcion}
                    onChange={(e) => onChangeEditDescripcion(e.target.value)}
                    maxLength={2000}
                    disabled={isUpdating}
                  />
                  {editErrors.descripcion && <span className="form-error" role="alert">{editErrors.descripcion}</span>}
                </div>

                <div className="modal-actions-row">
                  <button type="submit" className="btn-primary btn-sm btn-with-icon" disabled={isUpdating}>
                    <Save size={14} aria-hidden="true" />
                    <span>{isUpdating ? 'Guardando...' : 'Guardar cambios'}</span>
                  </button>
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={onCancelEdit}
                    disabled={isUpdating}
                  >
                    Cancelar edición
                  </button>
                </div>
              </form>
            ) : (
              <div style={{ marginBottom: '1.5rem' }}>
                <h3 className="modal-ticket-title">{ticket.asunto}</h3>
                <p className="modal-ticket-desc">{ticket.descripcion}</p>

                {ticket.estado === 'abierto' ? (
                  <div className="modal-actions-col">
                    <div className="modal-actions-row">
                      <button
                        type="button"
                        className="btn-secondary btn-sm btn-with-icon"
                        onClick={onStartEdit}
                      >
                        <Pencil size={14} aria-hidden="true" />
                        <span>Editar solicitud</span>
                      </button>
                      {!confirmCancel && (
                        <button
                          type="button"
                          className="btn-danger btn-sm btn-with-icon"
                          onClick={() => setConfirmCancel(true)}
                          disabled={isCancelling}
                        >
                          <Trash2 size={14} aria-hidden="true" />
                          <span>Cancelar solicitud</span>
                        </button>
                      )}
                    </div>

                    {confirmCancel && (
                      <div className="inline-confirm-box" role="alertdialog" aria-label="Confirmar cancelación de solicitud">
                        <span>¿Cancelar esta solicitud? Esta acción no se puede deshacer.</span>
                        <div className="inline-confirm-actions">
                          <button
                            type="button"
                            className="btn-danger btn-sm"
                            onClick={onCancelTicket}
                            disabled={isCancelling}
                          >
                            {isCancelling ? 'Cancelando...' : 'Confirmar cancelación'}
                          </button>
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={() => setConfirmCancel(false)}
                            disabled={isCancelling}
                          >
                            Mantener
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="form-hint hint-inline" style={{ marginTop: '0.75rem' }}>
                    <Info size={14} aria-hidden="true" />
                    <span>
                      Esta solicitud se encuentra en estado <strong>{ticket.estado}</strong> y no admite modificaciones por el solicitante.
                    </span>
                  </p>
                )}
              </div>
            )}

            <TicketTimeline eventos={eventos} />
          </div>
        )}
      </div>
    </div>
  );
}
