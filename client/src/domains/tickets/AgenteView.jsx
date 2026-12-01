import React, { useState, useEffect } from 'react';
import { AlertTriangle, Inbox, CircleDot, Clock, CheckCircle2 } from 'lucide-react';
import { TicketCard } from '../../shared/ui/TicketCard.jsx';
import { TicketWorkflowGuide } from '../../shared/ui/TicketWorkflowGuide.jsx';
import { aiApi } from '../ai/ai.api.js';
import { AiSettingsView } from '../ai/AiSettingsView.jsx';
import { ticketsApi } from './tickets.api.js';
import { AgenteTicketModal } from './AgenteTicketModal.jsx';

function getAgenteNextHint(ticket, usuarioId) {
  if (ticket.estado === 'abierto') {
    return 'Siguiente paso: Tomar ticket para iniciar atención';
  }
  if (ticket.estado === 'en_atencion') {
    if (ticket.agente_id === usuarioId) {
      return ticket.categoria
        ? 'Asignado a ti · Listo para resolver tras completar soporte'
        : 'Siguiente paso: Sugerir/confirmar categoría con IA y resolver';
    }
    return `En atención por ${ticket.agente_nombre || `Agente #${ticket.agente_id}`}`;
  }
  if (ticket.estado === 'resuelto') {
    return 'Ticket resuelto · Trazabilidad completa disponible';
  }
  return 'Ticket cancelado por el solicitante';
}

export function AgenteView({
  usuario,
  activeNav = 'cola',
  aiConfig,
  onConfigUpdated,
  onContentReady,
  onOpenCountChange,
  onContextTicketChange,
  onQueueSummaryChange,
}) {
  const [tickets, setTickets] = useState([]);
  const [allCounts, setAllCounts] = useState({ total: 0, abierto: 0, en_atencion: 0, resuelto: 0 });
  const [filtroEstado, setFiltroEstado] = useState('');
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [queueError, setQueueError] = useState('');

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketEvents, setTicketEvents] = useState([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [isTaking, setIsTaking] = useState(false);
  const [isResolving, setIsResolving] = useState(false);
  const [isSavingCategory, setIsSavingCategory] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');

  const [loadingSuggestion, setLoadingSuggestion] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [actionMessage, setActionMessage] = useState(null);

  useEffect(() => {
    onContextTicketChange?.(selectedTicket);
  }, [selectedTicket]);

  const loadQueue = async (estado = filtroEstado) => {
    setLoadingTickets(true);
    setQueueError('');
    try {
      const [filteredData, allData] = await Promise.all([
        ticketsApi.list(estado),
        estado ? ticketsApi.list('') : Promise.resolve(null),
      ]);
      const visibleList = filteredData?.tickets || [];
      const fullList = allData ? allData.tickets || [] : visibleList;

      setTickets(visibleList);
      const counts = {
        total: fullList.length,
        abierto: fullList.filter((t) => t.estado === 'abierto').length,
        en_atencion: fullList.filter((t) => t.estado === 'en_atencion').length,
        resuelto: fullList.filter((t) => t.estado === 'resuelto').length,
      };
      setAllCounts(counts);
      onOpenCountChange?.(counts.abierto);
      onQueueSummaryChange?.(counts);
      onContentReady?.(`ag-${estado}-${visibleList.length}`);
    } catch (err) {
      setQueueError(err.message || 'No fue posible cargar la cola de tickets.');
    } finally {
      setLoadingTickets(false);
    }
  };

  useEffect(() => {
    if (activeNav === 'cola') {
      loadQueue();
    }
  }, [filtroEstado, activeNav]);

  const fetchAndApplyDetail = async (ticketId) => {
    const data = await ticketsApi.getDetail(ticketId);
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
    setQueueError('');
    try {
      await fetchAndApplyDetail(ticketId);
    } catch (err) {
      setQueueError(err.message || 'Error al consultar ticket');
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleTakeTicket = async () => {
    setIsTaking(true);
    setActionMessage(null);
    try {
      const data = await ticketsApi.take(selectedTicket.id);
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

  const handleRequestSuggestion = async () => {
    setLoadingSuggestion(true);
    setAiSuggestion(null);
    setActionMessage(null);
    try {
      const data = await aiApi.suggestCategory(selectedTicket.id);
      setAiSuggestion(data);
      if (data?.categoria) {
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

  const handleSaveCategory = async () => {
    if (!selectedCategory) {
      setActionMessage({ type: 'error', text: 'Seleccione una categoría válida antes de confirmar.' });
      return;
    }

    setIsSavingCategory(true);
    setActionMessage(null);
    try {
      const data = await ticketsApi.updateCategory(selectedTicket.id, selectedCategory);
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

  const handleResolveTicket = async () => {
    setIsResolving(true);
    setActionMessage(null);
    try {
      const data = await ticketsApi.resolve(selectedTicket.id);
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

  if (activeNav === 'ia') {
    return <AiSettingsView aiConfig={aiConfig} onConfigUpdated={onConfigUpdated} />;
  }

  return (
    <div>
      <section className="kpi-bento-grid" aria-label="Resumen de la cola" data-gsap-reveal>
        <button
          type="button"
          className={`kpi-card ${filtroEstado === '' ? 'is-active' : ''}`}
          onClick={() => setFiltroEstado('')}
        >
          <div className="kpi-icon-wrap kpi-neutral">
            <Inbox size={18} aria-hidden="true" />
          </div>
          <div>
            <span className="kpi-label">Total solicitudes</span>
            <strong className="kpi-value">{allCounts.total}</strong>
          </div>
        </button>

        <button
          type="button"
          className={`kpi-card ${filtroEstado === 'abierto' ? 'is-active' : ''}`}
          onClick={() => setFiltroEstado('abierto')}
        >
          <div className="kpi-icon-wrap kpi-open">
            <CircleDot size={18} aria-hidden="true" />
          </div>
          <div>
            <span className="kpi-label">Abiertos</span>
            <strong className="kpi-value">{allCounts.abierto}</strong>
          </div>
        </button>

        <button
          type="button"
          className={`kpi-card ${filtroEstado === 'en_atencion' ? 'is-active' : ''}`}
          onClick={() => setFiltroEstado('en_atencion')}
        >
          <div className="kpi-icon-wrap kpi-progress">
            <Clock size={18} aria-hidden="true" />
          </div>
          <div>
            <span className="kpi-label">En atención</span>
            <strong className="kpi-value">{allCounts.en_atencion}</strong>
          </div>
        </button>

        <button
          type="button"
          className={`kpi-card ${filtroEstado === 'resuelto' ? 'is-active' : ''}`}
          onClick={() => setFiltroEstado('resuelto')}
        >
          <div className="kpi-icon-wrap kpi-done">
            <CheckCircle2 size={18} aria-hidden="true" />
          </div>
          <div>
            <span className="kpi-label">Resueltos</span>
            <strong className="kpi-value">{allCounts.resuelto}</strong>
          </div>
        </button>
      </section>

      <TicketWorkflowGuide
        rol="agente"
        activeStage={filtroEstado}
        counts={allCounts}
        onFilterStage={setFiltroEstado}
      />

      {queueError && (
        <div className="alert alert-error" role="alert">
          <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span>{queueError}</span>
        </div>
      )}

      <section aria-labelledby="cola-title" className="card" data-gsap-reveal>
        <div className="section-header-row" style={{ marginBottom: '1.25rem' }}>
          <div>
            <h2 id="cola-title" className="card-title">Cola de atención de solicitudes</h2>
            <p className="card-description" style={{ marginBottom: 0 }}>
              Gestión y resolución de requerimientos asignados y pendientes.
            </p>
          </div>

          <div className="filter-bar" style={{ marginBottom: 0 }}>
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
          <div role="feed" aria-label="Cola general de tickets" className="tickets-feed">
            {tickets.map((t) => (
              <TicketCard
                key={t.id}
                ticket={t}
                nextStepHint={getAgenteNextHint(t, usuario.id)}
                footerMeta={
                  <>
                    Solicitante: <strong>{t.solicitante_nombre || `ID ${t.solicitante_id}`}</strong> ·{' '}
                    {new Date(t.creado_en).toLocaleString('es-CO')}
                  </>
                }
                actionLabel="Atender / Gestionar"
                onOpenDetail={handleOpenDetail}
              />
            ))}
          </div>
        )}
      </section>

      <AgenteTicketModal
        ticket={selectedTicket}
        usuario={usuario}
        eventos={ticketEvents}
        loadingDetail={loadingDetail}
        actionMessage={actionMessage}
        isTaking={isTaking}
        isResolving={isResolving}
        isSavingCategory={isSavingCategory}
        loadingSuggestion={loadingSuggestion}
        selectedCategory={selectedCategory}
        aiSuggestion={aiSuggestion}
        onSelectCategory={setSelectedCategory}
        onTakeTicket={handleTakeTicket}
        onRequestSuggestion={handleRequestSuggestion}
        onConfirmCategory={handleSaveCategory}
        onResolveTicket={handleResolveTicket}
        onClose={() => setSelectedTicket(null)}
      />
    </div>
  );
}
