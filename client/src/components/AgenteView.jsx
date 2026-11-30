import React, { useState, useEffect } from 'react';
import { api } from '../api.js';
import { StatusBadge, CategoryBadge } from './Badge.jsx';

const CATEGORIAS = ['hardware', 'software', 'red', 'acceso', 'otro'];

export function AgenteView({ usuario }) {
  const [tickets, setTickets] = useState([]);
  const [filtroEstado, setFiltroEstado] = useState('');
  const [loadingTickets, setLoadingTickets] = useState(false);

  // Detalle de ticket seleccionado
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketEvents, setTicketEvents] = useState([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Acciones en curso
  const [isTaking, setIsTaking] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');

  // Sugerencia de IA (HU-06)
  const [loadingSuggestion, setLoadingSuggestion] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null); // { categoria, origen, detalle }
  const [actionMessage, setActionMessage] = useState(null);

  const loadQueue = async (estado = filtroEstado) => {
    setLoadingTickets(true);
    try {
      const query = estado ? `?estado=${estado}` : '';
      const data = await api.get(`/api/tickets${query}`);
      setTickets(data?.tickets || []);
    } catch (err) {
      console.error('Error al cargar cola de tickets:', err);
    } finally {
      setLoadingTickets(false);
    }
  };

  useEffect(() => {
    loadQueue();
  }, [filtroEstado]);

  const fetchAndApplyDetail = async (ticketId) => {
    const data = await api.get(`/api/tickets/${ticketId}`);
    setSelectedTicket(data.ticket);
    setTicketEvents(data.eventos || []);
    setSelectedCategory(data.ticket.categoria || '');
  };

  const refreshDetail = async (ticketId) => {
    try {
      await fetchAndApplyDetail(ticketId);
    } catch (err) {
      console.warn('No se pudo refrescar el historial del ticket:', err.message);
    }
  };

  const handleOpenDetail = async (ticketId) => {
    setLoadingDetail(true);
    setSelectedTicket(null);
    setAiSuggestion(null);
    setActionMessage(null);
    try {
      await fetchAndApplyDetail(ticketId);
    } catch (err) {
      alert(err.message || 'Error al consultar ticket');
    } finally {
      setLoadingDetail(false);
    }
  };

  // Tomar ticket (HU-05)
  const handleTakeTicket = async () => {
    setIsTaking(true);
    setActionMessage(null);
    try {
      const data = await api.post(`/api/tickets/${selectedTicket.id}/tomar`);
      setSelectedTicket(data.ticket);
      setActionMessage({ type: 'success', text: 'Ticket tomado exitosamente. Ha pasado a estado En atención.' });
      await refreshDetail(data.ticket.id);
      loadQueue();
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message || 'Error al tomar el ticket' });
    } finally {
      setIsTaking(false);
    }
  };

  // Solicitar sugerencia de IA (HU-06)
  const handleRequestSuggestion = async () => {
    setLoadingSuggestion(true);
    setAiSuggestion(null);
    setActionMessage(null);
    try {
      const data = await api.post(`/api/tickets/${selectedTicket.id}/sugerencia`);
      setAiSuggestion(data);
      if (data?.categoria) {
        // Sugerir pero no guardar hasta confirmación explícita
        setSelectedCategory(data.categoria);
      }
    } catch (err) {
      setAiSuggestion({
        categoria: null,
        origen: 'error',
        detalle: err.message || 'No se pudo obtener sugerencia automática. Puede clasificar manualmente.',
      });
    } finally {
      setLoadingSuggestion(false);
    }
  };

  // Guardar categoría explícitamente (HU-05, HU-06)
  const handleSaveCategory = async () => {
    if (!selectedCategory) {
      alert('Seleccione una categoría válida.');
      return;
    }

    setIsSavingCategory(true);
    setActionMessage(null);
    try {
      const data = await api.patch(`/api/tickets/${selectedTicket.id}/categoria`, {
        categoria: selectedCategory,
      });
      setSelectedTicket(data.ticket);
      setActionMessage({ type: 'success', text: `Categoría guardada exitosamente como: ${selectedCategory}` });
      await refreshDetail(data.ticket.id);
      loadQueue();
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message || 'Error al guardar categoría' });
    } finally {
      setIsSavingCategory(false);
    }
  };

  // Resolver ticket (HU-05)
  const handleResolveTicket = async () => {
    const confirm = window.confirm('¿Desea marcar este ticket como resuelto?');
    if (!confirm) return;

    setIsResolving(true);
    setActionMessage(null);
    try {
      const data = await api.post(`/api/tickets/${selectedTicket.id}/resolver`);
      setSelectedTicket(data.ticket);
      setActionMessage({ type: 'success', text: 'El ticket ha sido marcado como resuelto.' });
      await refreshDetail(data.ticket.id);
      loadQueue();
    } catch (err) {
      setActionMessage({ type: 'error', text: err.message || 'Error al resolver el ticket' });
    } finally {
      setIsResolving(false);
    }
  };

  const isAssignedToMe = selectedTicket && selectedTicket.agente_id === usuario.id;

  return (
    <div>
      <section aria-labelledby="cola-title" className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
          <div>
            <h2 id="cola-title" className="card-title">Cola de atención de solicitudes</h2>
            <p className="card-description" style={{ marginBottom: 0 }}>
              Gestión y resolución de requerimientos asignados y pendientes.
            </p>
          </div>

          <div className="filter-bar">
            <label htmlFor="filtro-estado-agente" className="form-label" style={{ marginBottom: 0 }}>
              Filtrar cola:
            </label>
            <select
              id="filtro-estado-agente"
              className="form-select"
              style={{ width: 'auto' }}
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
            >
              <option value="">Todos los tickets</option>
              <option value="abierto">Abiertos (por tomar)</option>
              <option value="en_atencion">En atención</option>
              <option value="resuelto">Resueltos</option>
              <option value="cancelado">Cancelados</option>
            </select>
          </div>
        </div>

        {loadingTickets ? (
          <p className="form-hint" role="status">Cargando cola de tickets...</p>
        ) : tickets.length === 0 ? (
          <div className="alert alert-info" role="status">
            <span>No hay solicitudes en la cola para el filtro seleccionado.</span>
          </div>
        ) : (
          <div role="feed" aria-label="Cola general de tickets">
            {tickets.map((t) => (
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
                  <span>
                    Solicitante: <strong>{t.solicitante_nombre || `ID ${t.solicitante_id}`}</strong> · {new Date(t.creado_en).toLocaleString('es-CO')}
                  </span>
                  <button
                    type="button"
                    className="btn-secondary btn-sm"
                    onClick={() => handleOpenDetail(t.id)}
                  >
                    Atender / Gestionar →
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* MODAL / PANEL DE ATENCIÓN DE TICKET */}
      {selectedTicket && (
        <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-agent-ticket">
          <div className="modal-content">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '0.75rem' }}>
              <div>
                <span id="modal-agent-ticket" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-primary-dark)' }}>
                  {selectedTicket.numero}
                </span>
                <div style={{ marginTop: '0.25rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <StatusBadge estado={selectedTicket.estado} />
                  <CategoryBadge categoria={selectedTicket.categoria} />
                </div>
              </div>
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => setSelectedTicket(null)}
                aria-label="Cerrar ventana"
              >
                ✕ Cerrar
              </button>
            </div>

            {loadingDetail ? (
              <p role="status">Cargando detalles...</p>
            ) : (
              <div>
                {actionMessage && (
                  <div
                    className={`alert ${actionMessage.type === 'error' ? 'alert-error' : 'alert-success'}`}
                    role={actionMessage.type === 'error' ? 'alert' : 'status'}
                  >
                    <span>{actionMessage.type === 'error' ? '⚠️' : '✅'} {actionMessage.text}</span>
                  </div>
                )}

                <div style={{ marginBottom: '1.25rem' }}>
                  <h3 style={{ fontSize: '1.125rem', fontWeight: 600, marginBottom: '0.25rem' }}>
                    {selectedTicket.asunto}
                  </h3>
                  <p className="form-hint" style={{ marginBottom: '0.75rem' }}>
                    Solicitado por: <strong>{selectedTicket.solicitante_nombre}</strong> ({selectedTicket.solicitante_email})
                  </p>
                  <p style={{ whiteSpace: 'pre-wrap', color: 'var(--color-text-main)', fontSize: '0.9375rem', backgroundColor: 'var(--color-bg)', padding: '0.75rem', borderRadius: 'var(--radius-md)' }}>
                    {selectedTicket.descripcion}
                  </p>
                </div>

                {/* ACCIONES DEL AGENTE SEGÚN ESTADO */}
                <div className="card" style={{ backgroundColor: '#ffffff', borderColor: '#cbd5e1', padding: '1rem', marginBottom: '1.25rem' }}>
                  <h4 style={{ fontSize: '0.9375rem', fontWeight: 700, marginBottom: '0.75rem' }}>
                    Acciones de atención
                  </h4>

                  {/* CASO 1: TICKET EN ESTADO ABIERTO -> TOMAR TICKET */}
                  {selectedTicket.estado === 'abierto' && (
                    <div>
                      <p className="card-description" style={{ marginBottom: '0.75rem' }}>
                        Este ticket se encuentra en la cola general. Puede tomarlo para iniciar su atención.
                      </p>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={handleTakeTicket}
                        disabled={isTaking}
                      >
                        {isTaking ? 'Asignando ticket...' : '✋ Tomar ticket para atención'}
                      </button>
                    </div>
                  )}

                  {/* CASO 2: TICKET EN ATENCIÓN ASIGNADO A ESTE AGENTE */}
                  {selectedTicket.estado === 'en_atencion' && isAssignedToMe && (
                    <div className="form-col">
                      <div>
                        <p style={{ fontSize: '0.875rem', color: 'var(--color-success)', fontWeight: 600, marginBottom: '0.5rem' }}>
                          ✓ Ticket asignado a su cargo para atención.
                        </p>
                      </div>

                      {/* SECCIÓN DE IA Y CATEGORIZACIÓN (HU-06) */}
                      <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                          <label htmlFor="select-categoria" className="form-label">
                            Categoría del ticket:
                          </label>
                          <button
                            type="button"
                            className="btn-secondary btn-sm"
                            onClick={handleRequestSuggestion}
                            disabled={loadingSuggestion}
                          >
                            {loadingSuggestion ? 'Analizando con IA...' : '✨ Sugerir categoría con IA'}
                          </button>
                        </div>

                        {/* CUADRO DE SUGERENCIA DE IA */}
                        {aiSuggestion && (
                          <div className="ai-suggestion-box" role="region" aria-label="Sugerencia de categoría">
                            <div className="ai-suggestion-header">
                              <span>Propuesta del asistente inteligente</span>
                              <span className="ai-suggestion-origin">
                                {aiSuggestion.origen === 'local'
                                  ? 'Demostración local heurística'
                                  : aiSuggestion.origen === 'gemini'
                                  ? 'Modelo Google Gemini'
                                  : 'Servicio de IA'}
                              </span>
                            </div>
                            <p style={{ fontSize: '0.875rem', margin: '0.25rem 0' }}>
                              {aiSuggestion.categoria ? (
                                <>
                                  Categoría sugerida: <strong>{aiSuggestion.categoria}</strong>.
                                  <span style={{ display: 'block', fontSize: '0.75rem', color: '#0f766e', marginTop: '0.125rem' }}>
                                    (No se guarda hasta que presione el botón de confirmar abajo).
                                  </span>
                                </>
                              ) : (
                                <span style={{ color: 'var(--color-warning)' }}>
                                  ℹ️ {aiSuggestion.detalle || 'No se detectó una categoría concluyente. Por favor elija manualmente.'}
                                </span>
                              )}
                            </p>
                          </div>
                        )}

                        {/* SELECTOR MANUAL Y CONFIRMACIÓN */}
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginTop: '0.5rem' }}>
                          <select
                            id="select-categoria"
                            className="form-select"
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            style={{ maxWidth: '240px' }}
                          >
                            <option value="">-- Seleccionar categoría --</option>
                            {CATEGORIAS.map((cat) => (
                              <option key={cat} value={cat}>
                                {cat.charAt(0).toUpperCase() + cat.slice(1)}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="btn-primary btn-sm"
                            onClick={handleSaveCategory}
                            disabled={isSavingCategory || !selectedCategory}
                          >
                            {isSavingCategory ? 'Guardando...' : 'Confirmar categoría'}
                          </button>
                        </div>
                      </div>

                      {/* RESOLUCIÓN DEL TICKET (HU-05) */}
                      <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: '0.75rem', marginTop: '0.5rem' }}>
                        <p className="form-hint" style={{ marginBottom: '0.5rem' }}>
                          Una vez concluido el soporte técnico, marque el ticket como resuelto para cerrar su flujo.
                        </p>
                        <button
                          type="button"
                          className="btn-primary"
                          style={{ backgroundColor: '#16a34a' }}
                          onClick={handleResolveTicket}
                          disabled={isResolving}
                        >
                          {isResolving ? 'Resolviendo...' : '✓ Marcar ticket como Resuelto'}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* CASO 3: TICKET EN ATENCIÓN ASIGNADO A OTRO AGENTE */}
                  {selectedTicket.estado === 'en_atencion' && !isAssignedToMe && (
                    <div className="alert alert-info" role="status">
                      <span>
                        Ticket actualmente en atención por el agente: <strong>{selectedTicket.agente_nombre || `ID ${selectedTicket.agente_id}`}</strong>. Solo el agente asignado puede categorizar o resolver.
                      </span>
                    </div>
                  )}

                  {/* CASO 4: TICKET RESUELTO O CANCELADO */}
                  {(selectedTicket.estado === 'resuelto' || selectedTicket.estado === 'cancelado') && (
                    <p className="form-hint">
                      Este ticket finalizó su ciclo en estado <strong>{selectedTicket.estado}</strong> y no admite acciones operativas adicionales.
                    </p>
                  )}
                </div>

                {/* HISTORIAL Y AUDITORÍA */}
                <div>
                  <h4 style={{ fontSize: '0.875rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-muted)', letterSpacing: '0.05em' }}>
                    Historial de trazabilidad y eventos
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
