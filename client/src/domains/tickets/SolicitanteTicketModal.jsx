import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, CheckCircle2, X, Pencil, Trash2, Info, Save } from 'lucide-react';
import { StatusBadge, CategoryBadge } from '../../shared/ui/Badge.jsx';
import { TicketTimeline } from '../../shared/ui/TicketTimeline.jsx';
import { TicketStepProgress } from '../../shared/ui/TicketStepProgress.jsx';
import { TicketDialog } from '../../shared/ui/TicketDialog.jsx';

export function SolicitanteTicketModal({
  ticket,
  eventos,
  isEditing,
  editAsunto,
  editDescripcion,
  editErrors,
  isUpdating,
  isCancelling,
  actionMessage,
  onChangeEditAsunto,
  onChangeEditDescripcion,
  onStartEdit,
  onCancelEdit,
  onSubmitUpdate,
  onCancelTicket,
  onClose,
}) {
  const [confirmCancel, setConfirmCancel] = useState(false);
  const feedback = useRef(null);

  useEffect(() => {
    setConfirmCancel(false);
  }, [ticket?.id, ticket?.estado]);

  useEffect(() => {
    if (actionMessage?.type === 'success') feedback.current?.focus();
  }, [actionMessage]);

  if (!ticket) return null;

  const busy = isUpdating || isCancelling;
  const closeWhenReady = () => { if (!busy) onClose(); };

  return (
    <TicketDialog titleId="modal-ticket-num" onClose={closeWhenReady}>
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
          onClick={closeWhenReady}
          disabled={busy}
          aria-label="Cerrar detalle"
        >
          <X size={15} aria-hidden="true" />
          <span>Cerrar</span>
        </button>
      </div>

      <TicketStepProgress estado={ticket.estado} />
      {actionMessage && (
        <div
          ref={feedback}
          tabIndex={-1}
          className={`alert alert-${actionMessage.type}`}
          role={actionMessage.type === 'error' ? 'alert' : 'status'}
        >
          {actionMessage.type === 'error' ? (
            <AlertTriangle size={18} aria-hidden="true" />
          ) : (
            <CheckCircle2 size={18} aria-hidden="true" />
          )}
          <span>{actionMessage.text}</span>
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
              className={`form-input${editErrors.asunto ? ' is-invalid' : ''}`}
              value={editAsunto}
              onChange={(e) => onChangeEditAsunto(e.target.value)}
              maxLength={120}
              aria-invalid={!!editErrors.asunto}
              aria-describedby={editErrors.asunto ? 'edit-error-asunto' : undefined}
              disabled={isUpdating}
            />
            {editErrors.asunto && <span id="edit-error-asunto" className="form-error" role="alert">{editErrors.asunto}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="edit-desc" className="form-label">Descripción</label>
            <textarea
              id="edit-desc"
              rows={4}
              className={`form-textarea${editErrors.descripcion ? ' is-invalid' : ''}`}
              value={editDescripcion}
              onChange={(e) => onChangeEditDescripcion(e.target.value)}
              maxLength={2000}
              aria-invalid={!!editErrors.descripcion}
              aria-describedby={editErrors.descripcion ? 'edit-error-desc' : undefined}
              disabled={isUpdating}
            />
            {editErrors.descripcion && <span id="edit-error-desc" className="form-error" role="alert">{editErrors.descripcion}</span>}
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
    </TicketDialog>
  );
}
