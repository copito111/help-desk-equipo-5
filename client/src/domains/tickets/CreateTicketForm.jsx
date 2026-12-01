import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  CircleDot,
  FilePlus2,
  Headphones,
  Plus,
  Send,
} from 'lucide-react';
import { StatusBadge } from '../../shared/ui/Badge.jsx';
import { ticketsApi } from './tickets.api.js';
import { validateTicketFields } from './ticket.validation.js';

export function CreateTicketForm({ onViewDetail, onViewRequests }) {
  const [asunto, setAsunto] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState(null);

  const asuntoInput = useRef(null);
  const descripcionInput = useRef(null);
  const confirmacion = useRef(null);
  const shouldFocusNewForm = useRef(false);

  useEffect(() => {
    if (isSubmitting) return;

    if (createdTicket) {
      confirmacion.current?.focus();
    } else if (shouldFocusNewForm.current) {
      shouldFocusNewForm.current = false;
      asuntoInput.current?.focus();
    } else if (fieldErrors.asunto) {
      asuntoInput.current?.focus();
    } else if (fieldErrors.descripcion) {
      descripcionInput.current?.focus();
    }
  }, [createdTicket, fieldErrors, isSubmitting]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');
    setCreatedTicket(null);

    const { asunto: cleanAsunto, descripcion: cleanDesc, errors, isValid } = validateTicketFields({
      asunto,
      descripcion,
    });

    if (!isValid) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const data = await ticketsApi.create({
        asunto: cleanAsunto,
        descripcion: cleanDesc,
      });

      if (!data?.ticket?.id || !data.ticket.numero) {
        setGeneralError('No pudimos confirmar el registro. Revisa Mis solicitudes antes de volver a enviar.');
        return;
      }

      setCreatedTicket(data.ticket);
      setAsunto('');
      setDescripcion('');
    } catch (err) {
      if (err.campos) {
        setFieldErrors(err.campos);
      } else {
        setGeneralError(err.message || 'Error al registrar la solicitud');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="request-layout">
      <section aria-labelledby="form-solicitud-title" className="card request-card" data-gsap-reveal>
        <header className="request-card-heading">
          <span className="request-mark" aria-hidden="true">
            {createdTicket ? <CheckCircle2 size={23} /> : <FilePlus2 size={23} />}
          </span>
          <div>
            <h2 id="form-solicitud-title" className="card-title">
              {createdTicket ? 'Solicitud registrada' : 'Describe el problema'}
            </h2>
            {!createdTicket && (
              <p className="card-description">Cuéntanos qué pasó para que soporte pueda ayudarte.</p>
            )}
          </div>
        </header>

        {createdTicket ? (
          <>
            <div
              ref={confirmacion}
              className="request-receipt"
              role="status"
              tabIndex={-1}
            >
              <div>
                <span className="request-receipt-label">Número de ticket</span>
                <strong className="request-reference">{createdTicket.numero}</strong>
              </div>
              <StatusBadge estado={createdTicket.estado} />
            </div>
            <p className="request-receipt-description">Tu solicitud está en la cola de soporte. Puedes consultar su avance con este número.</p>
            <div className="request-actions">
              <button
                type="button"
                className="btn-primary btn-with-icon"
                onClick={() => onViewDetail(createdTicket.id)}
              >
                <span>Ver seguimiento</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="btn-secondary btn-with-icon"
                onClick={() => {
                  shouldFocusNewForm.current = true;
                  setCreatedTicket(null);
                }}
              >
                <Plus size={14} aria-hidden="true" />
                <span>Crear otra solicitud</span>
              </button>
            </div>
          </>
        ) : (
          <>
            {generalError && (
              <div className="alert alert-error" role="alert">
                <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
                <span>{generalError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="form-col request-form" noValidate aria-busy={isSubmitting}>
              <div className="form-group">
                <label htmlFor="ticket-asunto" className="form-label">
                  Asunto
                </label>
                <input
                  id="ticket-asunto"
                  ref={asuntoInput}
                  type="text"
                  className={`form-input ${fieldErrors.asunto ? 'is-invalid' : ''}`}
                  value={asunto}
                  onChange={(e) => setAsunto(e.target.value)}
                  placeholder="Ej. No puedo conectarme a la red Wi-Fi"
                  maxLength={120}
                  required
                  aria-describedby={fieldErrors.asunto ? 'error-asunto' : 'hint-asunto'}
                  aria-invalid={!!fieldErrors.asunto}
                  disabled={isSubmitting}
                />
                <div className="field-meta-row">
                  {fieldErrors.asunto ? (
                    <span id="error-asunto" className="form-error" role="alert">
                      {fieldErrors.asunto}
                    </span>
                  ) : (
                    <span id="hint-asunto" className="form-hint">Entre 1 y 120 caracteres</span>
                  )}
                  <span className="counter-text">{asunto.trim().length} / 120</span>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="ticket-desc" className="form-label">
                  Descripción
                </label>
                <textarea
                  id="ticket-desc"
                  ref={descripcionInput}
                  rows={5}
                  className={`form-textarea ${fieldErrors.descripcion ? 'is-invalid' : ''}`}
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                  placeholder="¿Qué estabas intentando hacer? ¿Qué ocurrió y desde cuándo?"
                  maxLength={2000}
                  required
                  aria-describedby={fieldErrors.descripcion ? 'error-desc' : 'hint-desc'}
                  aria-invalid={!!fieldErrors.descripcion}
                  disabled={isSubmitting}
                />
                <div className="field-meta-row">
                  {fieldErrors.descripcion ? (
                    <span id="error-desc" className="form-error" role="alert">
                      {fieldErrors.descripcion}
                    </span>
                  ) : (
                    <span id="hint-desc" className="form-hint">Hasta 2000 caracteres</span>
                  )}
                  <span className="counter-text">{descripcion.trim().length} / 2000</span>
                </div>
              </div>

              <div className="request-actions">
                <button
                  type="submit"
                  className="btn-primary btn-with-icon"
                  disabled={isSubmitting}
                >
                  <Send size={16} aria-hidden="true" />
                  <span>{isSubmitting ? 'Registrando solicitud...' : 'Enviar solicitud'}</span>
                </button>
              </div>
            </form>
          </>
        )}
      </section>

      <aside className="card request-guide" aria-labelledby="request-guide-title">
        <h2 id="request-guide-title" className="card-title">Qué pasa después</h2>
        <ol>
          <li>
            <CircleDot size={18} aria-hidden="true" />
            <div><strong>Abierto</strong><p>Guardamos tu solicitud y te damos un número de ticket.</p></div>
          </li>
          <li>
            <Headphones size={18} aria-hidden="true" />
            <div><strong>En atención</strong><p>Un agente toma tu solicitud de la cola de soporte.</p></div>
          </li>
          <li>
            <CheckCircle2 size={18} aria-hidden="true" />
            <div><strong>Resuelto</strong><p>Puedes revisar el cierre y el historial del ticket.</p></div>
          </li>
        </ol>
        <button type="button" className="btn-secondary btn-with-icon" onClick={onViewRequests}>
          <span>Ver mis solicitudes</span>
          <ArrowRight size={15} aria-hidden="true" />
        </button>
      </aside>
    </div>
  );
}
