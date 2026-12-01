import React, { useState, useEffect, useRef } from 'react';
import { AlertTriangle, Inbox, CircleDot, Clock, CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import { TicketCard } from '../../shared/ui/TicketCard.jsx';
import { aiApi } from '../ai/ai.api.js';
import { AiSettingsView } from '../ai/AiSettingsView.jsx';
import { ticketsApi } from './tickets.api.js';
import { AgenteTicketModal } from './AgenteTicketModal.jsx';

const QUEUE_FILTERS = [
  { value: '', count: 'total', label: 'Todos', tone: 'neutral', Icon: Inbox },
  { value: 'abierto', count: 'abierto', label: 'Abiertos', tone: 'open', Icon: CircleDot },
  { value: 'en_atencion', count: 'en_atencion', label: 'En atención', tone: 'progress', Icon: Clock },
  { value: 'resuelto', count: 'resuelto', label: 'Resueltos', tone: 'done', Icon: CheckCircle2 },
  { value: 'cancelado', count: 'cancelado', label: 'Cancelados', tone: 'neutral', Icon: XCircle },
];

function countByStatus(tickets) {
  const counts = { total: tickets.length, abierto: 0, en_atencion: 0, resuelto: 0, cancelado: 0 };
  for (const ticket of tickets) {
    if (Object.hasOwn(counts, ticket.estado) && ticket.estado !== 'total') counts[ticket.estado] += 1;
  }
  return counts;
}

function getAgenteNextHint(ticket, usuarioId) {
  if (ticket.estado === 'en_atencion') {
    if (ticket.agente_id === usuarioId) {
      return ticket.categoria
        ? 'Asignado a ti. Cuando termines el soporte, puedes resolverlo.'
        : 'Asignado a ti. Puedes elegir una categoría o pedir una sugerencia.';
    }
    return `En atención por ${ticket.agente_nombre || `Agente #${ticket.agente_id}`}`;
  }
  return null;
}

function getAgentActionLabel(ticket, usuarioId) {
  if (ticket.estado === 'abierto') return 'Revisar para tomar';
  if (ticket.estado === 'en_atencion' && ticket.agente_id === usuarioId) return 'Continuar atención';
  return 'Ver detalle';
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
  const [filtroEstado, setFiltroEstado] = useState('');
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [queueError, setQueueError] = useState('');
  const [queueReload, setQueueReload] = useState(0);

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketEvents, setTicketEvents] = useState([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState('');
  const detailRequest = useRef(0);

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

  const reloadQueue = () => setQueueReload((version) => version + 1);

  useEffect(() => {
    if (activeNav !== 'cola') return;

    let current = true;
    setLoadingTickets(true);
    setQueueError('');

    async function loadQueue() {
      try {
        const data = await ticketsApi.list();
        if (!current) return;
        if (!Array.isArray(data?.tickets)) throw new Error('La respuesta de la cola no contiene los tickets.');

        setTickets(data.tickets);
        const counts = countByStatus(data.tickets);
        onOpenCountChange?.(counts.abierto);
        onQueueSummaryChange?.(counts);
        onContentReady?.(`ag-${queueReload}-${counts.total}`);
      } catch (err) {
        if (current) {
          setQueueError(err.message || 'No fue posible cargar la cola.');
          onOpenCountChange?.(null);
          onQueueSummaryChange?.(null);
        }
      } finally {
        if (current) setLoadingTickets(false);
      }
    }

    loadQueue();
    return () => { current = false; };
  }, [activeNav, queueReload, onContentReady, onOpenCountChange, onQueueSummaryChange]);

  const allCounts = countByStatus(tickets);
  const visibleTickets = filtroEstado ? tickets.filter((ticket) => ticket.estado === filtroEstado) : tickets;

  const applyDetail = (data) => {
    setSelectedTicket(data.ticket);
    setTicketEvents(data.eventos || []);
    setSelectedCategory(data.ticket.categoria || '');
  };

  const refreshDetail = async (ticketId) => {
    try {
      applyDetail(await ticketsApi.getDetail(ticketId));
    } catch (err) {
      console.warn('No se pudo refrescar el historial del ticket:', err.message);
    }
  };

  const handleOpenDetail = async (ticketId) => {
    const request = ++detailRequest.current;
    setLoadingDetail(true);
    setSelectedTicket(null);
    setAiSuggestion(null);
    setActionMessage(null);
    setDetailError('');
    try {
      const data = await ticketsApi.getDetail(ticketId);
      if (request === detailRequest.current) applyDetail(data);
    } catch (err) {
      if (request === detailRequest.current) {
        setDetailError(err.message || 'No fue posible abrir el ticket.');
      }
    } finally {
      if (request === detailRequest.current) setLoadingDetail(false);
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
      reloadQueue();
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
      reloadQueue();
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
      reloadQueue();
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
      <section aria-labelledby="cola-title" className="card ticket-list-card" data-gsap-reveal>
        <div className="ticket-list-toolbar">
          <div>
            <h2 id="cola-title" className="card-title">Tickets de soporte</h2>
            {!loadingTickets && !queueError && <p className="form-hint">Resultados: {visibleTickets.length}</p>}
          </div>
          <button type="button" className="btn-secondary btn-with-icon" onClick={reloadQueue} disabled={loadingTickets}>
            <RefreshCw size={16} aria-hidden="true" />
            <span>Actualizar cola</span>
          </button>
        </div>

        <div className="kpi-bento-grid" role="group" aria-label="Filtrar tickets por estado">
          {QUEUE_FILTERS.map(({ value, count, label, tone, Icon }) => (
            <button
              key={count}
              type="button"
              className={`kpi-card${filtroEstado === value ? ' is-active' : ''}`}
              onClick={() => { setFiltroEstado(value); setDetailError(''); }}
              aria-pressed={filtroEstado === value}
              aria-controls="agent-ticket-results"
            >
              <span className={`kpi-icon-wrap kpi-${tone}`}><Icon size={17} aria-hidden="true" /></span>
              <span>
                <span className="kpi-label">{label}</span>
                <strong className="kpi-value">{loadingTickets || queueError ? '–' : allCounts[count]}</strong>
              </span>
            </button>
          ))}
        </div>

        {detailError && <p className="alert alert-error" role="alert">{detailError}</p>}
        {loadingDetail && <p className="form-hint" role="status">Abriendo ticket...</p>}
        <div id="agent-ticket-results">
          {loadingTickets ? (
            <p className="form-hint" role="status">Cargando cola de tickets...</p>
          ) : queueError ? (
            <div className="alert alert-error" role="alert">
              <AlertTriangle size={18} aria-hidden="true" />
              <span>{queueError} Usa Actualizar cola para reintentar.</span>
            </div>
          ) : visibleTickets.length === 0 ? (
            <div className="ticket-empty">
              <Inbox size={23} aria-hidden="true" />
              <p role="status">{filtroEstado ? 'No hay tickets en este estado.' : 'La cola está vacía.'}</p>
              {filtroEstado && <button type="button" className="btn-secondary" onClick={() => setFiltroEstado('')}>Ver todos los tickets</button>}
            </div>
          ) : (
            <div className="tickets-feed">
              {visibleTickets.map((t) => (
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
                  actionLabel={getAgentActionLabel(t, usuario.id)}
                  emphasizeAction={t.estado === 'abierto' || (t.estado === 'en_atencion' && t.agente_id === usuario.id)}
                  onOpenDetail={handleOpenDetail}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <AgenteTicketModal
        ticket={selectedTicket}
        usuario={usuario}
        eventos={ticketEvents}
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
