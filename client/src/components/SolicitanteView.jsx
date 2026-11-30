import React, { useState, useEffect, useRef } from 'react';
import { api } from '../api.js';
import { StatusBadge, CategoryBadge } from './Badge.jsx';

export function SolicitanteView() {
  const [activeTab, setActiveTab] = useState('nueva'); // 'nueva' | 'mis_tickets'

  // Estado para Nueva Solicitud (HU-01)
  const [asunto, setAsunto] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [generalError, setGeneralError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdTicket, setCreatedTicket] = useState(null);
  const asuntoInput = useRef(null);
  const descripcionInput = useRef(null);
  const confirmacion = useRef(null);

  // Estado para Mis Solicitudes (HU-03, HU-04)
  const [filtroEstado, setFiltroEstado] = useState('');
  const [recargaLista, setRecargaLista] = useState(0);
  const [lista, setLista] = useState({ estado: '', recarga: 0, fase: 'cargando', tickets: [] });
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketEvents, setTicketEvents] = useState([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Estado para Edición (HU-04)
  const [isEditing, setIsEditing] = useState(false);
  const [editAsunto, setEditAsunto] = useState('');
  const [editDescripcion, setEditDescripcion] = useState('');
  const [editErrors, setEditErrors] = useState({});
  const [isUpdating, setIsUpdating] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const recargarLista = () => setRecargaLista((recarga) => recarga + 1);

  useEffect(() => {
    if (activeTab !== 'mis_tickets') return;

    let vigente = true;
    const consulta = { estado: filtroEstado, recarga: recargaLista };
    setLista({ ...consulta, fase: 'cargando', tickets: [] });

    async function cargarLista() {
      try {
        const query = filtroEstado ? `?estado=${filtroEstado}` : '';
        const data = await api.get(`/api/tickets${query}`);
        // CU-19: solo una respuesta válida puede mostrar una lista vacía.
        if (!Array.isArray(data?.tickets)) throw new Error('Respuesta de listado no válida');
        if (vigente) setLista({ ...consulta, fase: 'lista', tickets: data.tickets });
      } catch {
        if (vigente) setLista({ ...consulta, fase: 'error', tickets: [] });
      }
    }

    cargarLista();
    return () => { vigente = false; };
  }, [activeTab, filtroEstado, recargaLista]);

  const faseLista = lista.estado === filtroEstado && lista.recarga === recargaLista ? lista.fase : 'cargando';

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

  // Manejar envío de nueva solicitud (HU-01)
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setGeneralError('');
    setCreatedTicket(null);
    const errors = {};

    const cleanAsunto = asunto.trim();
    const cleanDesc = descripcion.trim();

    if (!cleanAsunto) {
      errors.asunto = 'El asunto es obligatorio y no puede consistir solo de espacios';
    } else if (cleanAsunto.length > 120) {
      errors.asunto = 'El asunto no puede exceder 120 caracteres';
    }

    if (!cleanDesc) {
      errors.descripcion = 'La descripción es obligatoria y no puede consistir solo de espacios';
    } else if (cleanDesc.length > 2000) {
      errors.descripcion = 'La descripción no puede exceder 2000 caracteres';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    try {
      const data = await api.post('/api/tickets', {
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

  // Ver detalle de un ticket
  const handleOpenDetail = async (ticketId) => {
    setLoadingDetail(true);
    setSelectedTicket(null);
    setIsEditing(false);
    try {
      const data = await api.get(`/api/tickets/${ticketId}`);
      setSelectedTicket(data.ticket);
      setTicketEvents(data.eventos || []);
      setEditAsunto(data.ticket.asunto);
      setEditDescripcion(data.ticket.descripcion);
    } catch (err) {
      alert(err.message || 'Error al consultar el detalle');
    } finally {
      setLoadingDetail(false);
    }
  };

  // Guardar edición (HU-04)
  const handleUpdateTicket = async (e) => {
    e.preventDefault();
    const errors = {};
    const cleanAsunto = editAsunto.trim();
    const cleanDesc = editDescripcion.trim();

    if (!cleanAsunto) {
      errors.asunto = 'El asunto no puede estar vacío';
    } else if (cleanAsunto.length > 120) {
      errors.asunto = 'El asunto no puede superar 120 caracteres';
    }

    if (!cleanDesc) {
      errors.descripcion = 'La descripción no puede estar vacía';
    } else if (cleanDesc.length > 2000) {
      errors.descripcion = 'La descripción no puede superar 2000 caracteres';
    }

    if (Object.keys(errors).length > 0) {
      setEditErrors(errors);
      return;
    }

    setEditErrors({});
    setIsUpdating(true);

    try {
      const data = await api.patch(`/api/tickets/${selectedTicket.id}`, {
        asunto: cleanAsunto,
        descripcion: cleanDesc,
      });

      setSelectedTicket(data.ticket);
      setIsEditing(false);
      // Recargar eventos y lista
      handleOpenDetail(selectedTicket.id);
      recargarLista();
    } catch (err) {
      alert(err.message || 'Error al actualizar solicitud');
    } finally {
      setIsUpdating(false);
    }
  };

  // Cancelar ticket lógicamente (HU-04)
  const handleCancelTicket = async () => {
    const confirm = window.confirm(
      '¿Está seguro de que desea cancelar esta solicitud? Esta acción no se puede deshacer.'
    );
    if (!confirm) return;

    setIsCancelling(true);
    try {
      const data = await api.del(`/api/tickets/${selectedTicket.id}`);
      setSelectedTicket(data.ticket);
      handleOpenDetail(selectedTicket.id);
      recargarLista();
    } catch (err) {
      alert(err.message || 'Error al cancelar la solicitud');
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div>
      <nav className="tabs-nav" aria-label="Navegación del solicitante">
        <button
          type="button"
          className={`tab-btn ${activeTab === 'nueva' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('nueva')}
        >
          Nueva solicitud
        </button>
        <button
          type="button"
          className={`tab-btn ${activeTab === 'mis_tickets' ? 'is-active' : ''}`}
          onClick={() => setActiveTab('mis_tickets')}
        >
          Mis solicitudes
        </button>
      </nav>

      {/* PESTAÑA: NUEVA SOLICITUD (HU-01) */}
      {activeTab === 'nueva' && (
        <section aria-labelledby="form-solicitud-title" className="card">
          <h2 id="form-solicitud-title" className="card-title">Registrar nueva solicitud</h2>
          <p className="card-description">
            Complete los campos para generar un ticket de atención técnica.
          </p>

          {createdTicket && (
            <div
              ref={confirmacion}
              className="alert alert-success"
              role="status"
              tabIndex={-1}
              style={{ flexDirection: 'column' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
                <span>✅ Solicitud registrada exitosamente</span>
              </div>
              <p style={{ marginTop: '0.25rem' }}>
                Su número de ticket asignado es: <strong>{createdTicket.numero}</strong> en estado inicial{' '}
                <StatusBadge estado={createdTicket.estado} />.
              </p>
              <div style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => {
                    setActiveTab('mis_tickets');
                    handleOpenDetail(createdTicket.id);
                  }}
                >
                  Ver seguimiento →
                </button>
                <button
                  type="button"
                  className="btn-secondary btn-sm"
                  onClick={() => {
                    setCreatedTicket(null);
                    asuntoInput.current?.focus();
                  }}
                >
                  Crear otra solicitud
                </button>
              </div>
            </div>
          )}

          {generalError && (
            <div className="alert alert-error" role="alert">
              <span>⚠️ {generalError}</span>
            </div>
          )}

          <form onSubmit={handleCreateSubmit} className="form-col" noValidate>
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
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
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
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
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
                className="btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Registrando solicitud...' : 'Enviar solicitud'}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* PESTAÑA: MIS SOLICITUDES (HU-03, HU-04) */}
      {activeTab === 'mis_tickets' && (
        <section aria-labelledby="mis-tickets-title" className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <h2 id="mis-tickets-title" className="card-title">Mis solicitudes registradas</h2>
              <p className="card-description" style={{ marginBottom: 0 }}>
                Consulte el avance, estado e historial de sus requerimientos.
              </p>
            </div>

            <div className="filter-bar">
              <label htmlFor="filtro-estado-solicitante" className="form-label" style={{ marginBottom: 0 }}>
                Filtrar por estado:
              </label>
              <select
                id="filtro-estado-solicitante"
                className="form-select"
                style={{ width: 'auto' }}
                value={filtroEstado}
                onChange={(e) => setFiltroEstado(e.target.value)}
              >
                <option value="">Todos los estados</option>
                <option value="abierto">Abierto</option>
                <option value="en_atencion">En atención</option>
                <option value="resuelto">Resuelto</option>
                <option value="cancelado">Cancelado</option>
              </select>
            </div>
          </div>

          {faseLista === 'cargando' ? (
            <p className="form-hint" role="status">Cargando solicitudes...</p>
          ) : faseLista === 'error' ? (
            <>
              <div className="alert alert-error" role="alert">
                <span>No se pudieron cargar las solicitudes. Intenta de nuevo.</span>
              </div>
              <button type="button" className="btn-secondary btn-sm" onClick={recargarLista}>
                Reintentar consulta
              </button>
            </>
          ) : lista.tickets.length === 0 ? (
            <div className="alert alert-info" role="status">
              <span>No se encontraron solicitudes registradas con el filtro seleccionado.</span>
            </div>
          ) : (
            <div role="feed" aria-label="Lista de mis tickets">
              {lista.tickets.map((t) => (
                <article key={t.id} className="ticket-item">
                  <div className="ticket-header">
                    <span className="ticket-num">{t.numero}</span>
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <CategoryBadge categoria={t.categoria} />
                      <StatusBadge estado={t.estado} />
                    </div>
                  </div>
                  <h3 className="ticket-title">{t.asunto}</h3>
                  <p className="ticket-desc">{t.descripcion}</p>
                  <div className="ticket-footer">
                    <span>Registrado el {new Date(t.creado_en).toLocaleString('es-CO')}</span>
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={() => handleOpenDetail(t.id)}
                    >
                      Ver detalle e historial →
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* MODAL DETALLE DE TICKET (HU-03, HU-04) */}
      {selectedTicket && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-ticket-num">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
              <div>
                <span id="modal-ticket-num" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary-dark)' }}>
                  {selectedTicket.numero}
                </span>
                <div style={{ marginTop: '0.25rem', display: 'flex', gap: '0.5rem' }}>
                  <StatusBadge estado={selectedTicket.estado} />
                  <CategoryBadge categoria={selectedTicket.categoria} />
                </div>
              </div>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => setSelectedTicket(null)}
                aria-label="Cerrar detalle"
              >
                ✕ Cerrar
              </button>
            </div>

            {loadingDetail ? (
              <p role="status">Cargando información del ticket...</p>
            ) : (
              <div>
                {/* FORMULARIO DE EDICIÓN O VISTA DE TEXTO */}
                {isEditing ? (
                  <form onSubmit={handleUpdateTicket} className="form-col" style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>Editar solicitud abierta</h3>
                    <div className="form-group">
                      <label htmlFor="edit-asunto" className="form-label">Asunto</label>
                      <input
                        id="edit-asunto"
                        type="text"
                        className="form-input"
                        value={editAsunto}
                        onChange={(e) => setEditAsunto(e.target.value)}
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
                        onChange={(e) => setEditDescripcion(e.target.value)}
                        maxLength={2000}
                        disabled={isUpdating}
                      />
                      {editErrors.descripcion && <span className="form-error" role="alert">{editErrors.descripcion}</span>}
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button type="submit" className="btn-primary btn-sm" disabled={isUpdating}>
                        {isUpdating ? 'Guardando...' : 'Guardar cambios'}
                      </button>
                      <button
                        type="button"
                        className="btn-secondary btn-sm"
                        onClick={() => setIsEditing(false)}
                        disabled={isUpdating}
                      >
                        Cancelar edición
                      </button>
                    </div>
                  </form>
                ) : (
                  <div style={{ marginBottom: '1.5rem' }}>
                    <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.5rem' }}>
                      {selectedTicket.asunto}
                    </h3>
                    <p style={{ whiteSpace: 'pre-wrap', color: 'var(--color-text-main)', fontSize: '0.9375rem', backgroundColor: 'var(--color-bg)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
                      {selectedTicket.descripcion}
                    </p>

                    {/* ACCIONES DEL SOLICITANTE SOLO SI ESTÁ ABIERTO */}
                    {selectedTicket.estado === 'abierto' ? (
                      <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem' }}>
                        <button
                          type="button"
                          className="btn-secondary btn-sm"
                          onClick={() => setIsEditing(true)}
                        >
                          ✏️ Editar solicitud
                        </button>
                        <button
                          type="button"
                          className="btn-danger btn-sm"
                          onClick={handleCancelTicket}
                          disabled={isCancelling}
                        >
                          {isCancelling ? 'Cancelando...' : '🗑️ Cancelar solicitud'}
                        </button>
                      </div>
                    ) : (
                      <p className="form-hint" style={{ marginTop: '0.75rem' }}>
                        ℹ️ Esta solicitud se encuentra en estado <strong>{selectedTicket.estado}</strong> y no admite modificaciones por el solicitante.
                      </p>
                    )}
                  </div>
                )}

                {/* HISTORIAL DE EVENTOS */}
                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-muted)', letterSpacing: '0.05em' }}>
                    Historial de eventos y trazabilidad
                  </h4>
                  <div className="events-timeline" role="list">
                    {ticketEvents.map((evt) => (
                      <div key={evt.id} className="event-item" role="listitem">
                        <span className="event-header">
                          {evt.accion.toUpperCase()} · {evt.actor_nombre} ({evt.actor_rol})
                        </span>
                        <span className="event-detail">{evt.detalle}</span>
                        <span className="event-time">
                          {new Date(evt.creado_en).toLocaleString('es-CO')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
