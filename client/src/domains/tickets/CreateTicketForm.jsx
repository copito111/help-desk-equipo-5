import React, { useState, useEffect, useRef } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Plus,
  Send,
} from 'lucide-react';
import { StatusBadge } from '../../shared/ui/Badge.jsx';
import { ticketsApi } from './tickets.api.js';
import { validateTicketFields } from './ticket.validation.js';

export function CreateTicketForm({ onViewDetail }) {
  const [asunto, setAsunto] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState(null);

  const asuntoInput = useRef(null);
  const descripcionInput = useRef(null);
  const confirmacion = useRef(null);

  useEffect(() => {
    if (isSubmitting) return;

    if (createdTicket) {
      confirmacion.current?.focus();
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

      if (data?.ticket) {
        setCreatedTicket(data.ticket);
        setAsunto('');
        setDescripcion('');
      }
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
    <section aria-labelledby="form-solicitud-title" className="card" data-gsap-reveal>
      <h2 id="form-solicitud-title" className="card-title">Registrar nueva solicitud</h2>
      <p className="card-description">
        Complete los campos para generar un ticket de atención técnica con trazabilidad inmediata.
      </p>

      {createdTicket && (
        <div
          ref={confirmacion}
          className="alert alert-success"
          role="status"
          tabIndex={-1}
          style={{ flexDirection: 'column' }}
        >
          <div className="alert-heading-row">
            <CheckCircle2 size={18} aria-hidden="true" />
            <span>Solicitud registrada exitosamente</span>
          </div>
          <p className="alert-body-text">
            Su número de ticket asignado es: <strong className="mono-num">{createdTicket.numero}</strong> en estado inicial{' '}
            <StatusBadge estado={createdTicket.estado} />.
          </p>
          <div className="alert-actions-row">
            <button
              type="button"
              className="btn-secondary btn-sm btn-with-icon"
              onClick={() => onViewDetail(createdTicket.id)}
            >
              <span>Ver seguimiento</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="btn-secondary btn-sm btn-with-icon"
              onClick={() => {
                setCreatedTicket(null);
                asuntoInput.current?.focus();
              }}
            >
              <Plus size={14} aria-hidden="true" />
              <span>Crear otra solicitud</span>
            </button>
          </div>
        </div>
      )}

      {generalError && (
        <div className="alert alert-error" role="alert">
          <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span>{generalError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-col" noValidate>
        <div className="form-group">
          <label htmlFor="ticket-asunto" className="form-label">
            Asunto de la solicitud
          </label>
          <input
            id="ticket-asunto"
            ref={asuntoInput}
            type="text"
            className={`form-input ${fieldErrors.asunto ? 'is-invalid' : ''}`}
            value={asunto}
            onChange={(e) => setAsunto(e.target.value)}
            placeholder="Breve resumen del incidente (ej. Fallo en monitor de oficina)"
            maxLength={120}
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
            Descripción detallada
          </label>
          <textarea
            id="ticket-desc"
            ref={descripcionInput}
            rows={5}
            className={`form-textarea ${fieldErrors.descripcion ? 'is-invalid' : ''}`}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Describa el comportamiento observado, mensajes de error o acciones intentadas..."
            maxLength={2000}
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

        <div>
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
    </section>
  );
}
