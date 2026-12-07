import React, { useState, useEffect, useRef } from 'react';
import { RefreshCw, AlertTriangle, Inbox, Plus } from 'lucide-react';
import { TicketCard } from '../../shared/ui/TicketCard.jsx';
import { ticketsApi } from './tickets.api.js';
import { validateTicketFields } from './ticket.validation.js';
import { CreateTicketForm } from './CreateTicketForm.jsx';
import { SolicitanteTicketModal } from './SolicitanteTicketModal.jsx';

function getSolicitanteNextHint(ticket) {
  if (ticket.estado === 'abierto') {
    return 'Puedes editar o cancelar mientras esté abierto.';
  }
  if (ticket.estado === 'en_atencion') {
    return 'Un agente está atendiendo tu solicitud.';
  }
  if (ticket.estado === 'resuelto') {
    return 'Consulta el cierre en el historial.';
  }
  return null;
}

export function SolicitanteView({
  activeTab: controlledTab,
  onTabChange,
  onContentReady,
  onContextTicketChange,
  onQueueSummaryChange,
}) {
  const [internalTab, setInternalTab] = useState('nueva');
  const activeTab = controlledTab ?? internalTab;
  const setActiveTab = onTabChange ?? setInternalTab;

  const [filtroEstado, setFiltroEstado] = useState('');
  const [recargaLista, setRecargaLista] = useState(0);
  const [lista, setLista] = useState({ estado: '', recarga: 0, fase: 'cargando', tickets: [] });
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketEvents, setTicketEvents] = useState([]);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [detailError, setDetailError] = useState('');
  const detailRequest = useRef(0);

  const [isEditing, setIsEditing] = useState(false);
  const [editAsunto, setEditAsunto] = useState('');
  const [editDescripcion, setEditDescripcion] = useState('');
  const [editErrors, setEditErrors] = useState({});
  const [isUpdating, setIsUpdating] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [modalActionMessage, setModalActionMessage] = useState(null);

  const recargarLista = () => setRecargaLista((recarga) => recarga + 1);

  useEffect(() => {
    onContextTicketChange?.(selectedTicket);
  }, [selectedTicket]);

  useEffect(() => {
    if (activeTab !== 'mis_tickets') return;

    let vigente = true;
    const consulta = { estado: filtroEstado, recarga: recargaLista };
    setLista({ ...consulta, fase: 'cargando', tickets: [] });

    async function cargarLista() {
      try {
        const data = await ticketsApi.list(filtroEstado);
        // CU-19: solo una respuesta válida puede mostrar una lista vacía.
        if (!Array.isArray(data?.tickets)) throw new Error('Respuesta de listado no válida');
        if (vigente) {
          setLista({ ...consulta, fase: 'lista', tickets: data.tickets });
          if (!filtroEstado) {
            onQueueSummaryChange?.({
              total: data.tickets.length,
              abierto: data.tickets.filter((t) => t.estado === 'abierto').length,
              en_atencion: data.tickets.filter((t) => t.estado === 'en_atencion').length,
              resuelto: data.tickets.filter((t) => t.estado === 'resuelto').length,
            });
          }
          onContentReady?.(`sol-${filtroEstado}-${data.tickets.length}`);
        }
      } catch {
        if (vigente) setLista({ ...consulta, fase: 'error', tickets: [] });
      }
    }

    cargarLista();
    return () => {
      vigente = false;
    };
  }, [activeTab, filtroEstado, recargaLista, onContentReady, onQueueSummaryChange]);

  const faseLista =
    lista.estado === filtroEstado && lista.recarga === recargaLista ? lista.fase : 'cargando';

  const applyDetail = (data) => {
    setSelectedTicket(data.ticket);
    setTicketEvents(data.eventos || []);
    setEditAsunto(data.ticket.asunto);
    setEditDescripcion(data.ticket.descripcion);
  };

  const handleOpenDetail = async (ticketId) => {
    const request = ++detailRequest.current;
    setLoadingDetail(true);
    setSelectedTicket(null);
    setIsEditing(false);
    setEditErrors({});
    setDetailError('');
    setModalActionMessage(null);
    try {
      const data = await ticketsApi.getDetail(ticketId);
      if (request === detailRequest.current) applyDetail(data);
    } catch (err) {
      if (request === detailRequest.current) {
        setDetailError(err.message || 'Error al consultar el detalle de la solicitud.');
      }
    } finally {
      if (request === detailRequest.current) setLoadingDetail(false);
    }
  };

  const finishTicketAction = async (ticket, message) => {
    setSelectedTicket(ticket);
    try {
      applyDetail(await ticketsApi.getDetail(ticket.id));
    } catch {
      message += ' Vuelve a abrir la solicitud para actualizar el historial.';
    }
    setModalActionMessage({ type: 'success', text: message });
    recargarLista();
  };

  const handleUpdateTicket = async (e) => {
    e.preventDefault();
    setModalActionMessage(null);
    const { asunto: cleanAsunto, descripcion: cleanDesc, errors, isValid } = validateTicketFields({
      asunto: editAsunto,
      descripcion: editDescripcion,
    });

    if (!isValid) {
      setEditErrors(errors);
      return;
    }

    setEditErrors({});
    setIsUpdating(true);

    try {
      const data = await ticketsApi.update(selectedTicket.id, {
        asunto: cleanAsunto,
        descripcion: cleanDesc,
      });
      setIsEditing(false);
      await finishTicketAction(data.ticket, 'Cambios guardados.');
    } catch (err) {
      setModalActionMessage({ type: 'error', text: err.message || 'No se pudieron guardar los cambios.' });
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancelTicket = async () => {
    setIsCancelling(true);
    setModalActionMessage(null);
    try {
      const data = await ticketsApi.cancel(selectedTicket.id);
      await finishTicketAction(data.ticket, 'Solicitud cancelada.');
    } catch (err) {
      setModalActionMessage({ type: 'error', text: err.message || 'No se pudo cancelar la solicitud.' });
    } finally {
      setIsCancelling(false);
    }
  };

  return (
    <div>
      {detailError && (
        <div className="alert alert-error" role="alert">
          <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
          <span>{detailError}</span>
        </div>
      )}
      {loadingDetail && <p className="form-hint" role="status">Abriendo solicitud...</p>}

      {activeTab === 'nueva' && (
        <CreateTicketForm
          onViewRequests={() => setActiveTab('mis_tickets')}
          onViewDetail={(ticketId) => {
            setFiltroEstado('');
            recargarLista();
            setActiveTab('mis_tickets');
            handleOpenDetail(ticketId);
          }}
        />
      )}

      {activeTab === 'mis_tickets' && (
        <section aria-labelledby="mis-tickets-title" className="card ticket-list-card" data-gsap-reveal>
          <div className="ticket-list-toolbar">
            <div>
              <h2 id="mis-tickets-title" className="card-title">Seguimiento de solicitudes</h2>
              {faseLista === 'lista' && <p className="form-hint">Resultados: {lista.tickets.length}</p>}
            </div>

            <div className="ticket-list-controls">
              <div className="filter-bar">
                <label htmlFor="filtro-estado-solicitante" className="form-label">Estado</label>
                <select
                  id="filtro-estado-solicitante"
                  className="form-select"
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
              <button type="button" className="btn-primary btn-with-icon" onClick={() => setActiveTab('nueva')}>
                <Plus size={17} aria-hidden="true" />
                <span>Nueva solicitud</span>
              </button>
            </div>
          </div>

          {faseLista === 'cargando' ? (
            <p className="form-hint" role="status">Cargando solicitudes...</p>
          ) : faseLista === 'error' ? (
            <>
              <div className="alert alert-error" role="alert">
                <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
                <span>No se pudieron cargar las solicitudes. Intenta de nuevo.</span>
              </div>
              <button type="button" className="btn-secondary btn-sm btn-with-icon" onClick={recargarLista}>
                <RefreshCw size={14} aria-hidden="true" />
                <span>Reintentar consulta</span>
              </button>
            </>
          ) : lista.tickets.length === 0 ? (
            <div className="ticket-empty">
              <Inbox size={23} aria-hidden="true" />
              <p role="status">{filtroEstado ? 'No tienes solicitudes en este estado.' : 'Aún no tienes solicitudes.'}</p>
              {filtroEstado && (
                <button type="button" className="btn-secondary" onClick={() => setFiltroEstado('')}>
                  Ver todos los estados
                </button>
              )}
            </div>
          ) : (
            <div aria-label="Lista de mis tickets" className="tickets-feed">
              {lista.tickets.map((t) => (
                <TicketCard
                  key={t.id}
                  ticket={t}
                  nextStepHint={getSolicitanteNextHint(t)}
                  footerMeta={`Registrado el ${new Date(t.creado_en).toLocaleString('es-CO')}`}
                  actionLabel="Ver seguimiento"
                  onOpenDetail={handleOpenDetail}
                />
              ))}
            </div>
          )}
        </section>
      )}

      <SolicitanteTicketModal
        ticket={selectedTicket}
        eventos={ticketEvents}
        isEditing={isEditing}
        editAsunto={editAsunto}
        editDescripcion={editDescripcion}
        editErrors={editErrors}
        isUpdating={isUpdating}
        isCancelling={isCancelling}
        actionMessage={modalActionMessage}
        onChangeEditAsunto={setEditAsunto}
        onChangeEditDescripcion={setEditDescripcion}
        onStartEdit={() => {
          setModalActionMessage(null);
          setIsEditing(true);
        }}
        onCancelEdit={() => setIsEditing(false)}
        onSubmitUpdate={handleUpdateTicket}
        onCancelTicket={handleCancelTicket}
        onClose={() => setSelectedTicket(null)}
      />
    </div>
  );
}
