import React, { useState, useEffect } from 'react';
import { RefreshCw, AlertTriangle } from 'lucide-react';
import { TicketCard } from '../../shared/ui/TicketCard.jsx';
import { TicketWorkflowGuide } from '../../shared/ui/TicketWorkflowGuide.jsx';
import { ticketsApi } from './tickets.api.js';
import { validateTicketFields } from './ticket.validation.js';
import { CreateTicketForm } from './CreateTicketForm.jsx';
import { SolicitanteTicketModal } from './SolicitanteTicketModal.jsx';

function getSolicitanteNextHint(ticket) {
  if (ticket.estado === 'abierto') {
    return 'En espera de agente · Puedes editar o cancelar mientras siga abierto';
  }
  if (ticket.estado === 'en_atencion') {
    return 'Un agente está atendiendo tu solicitud actualmente';
  }
  if (ticket.estado === 'resuelto') {
    return 'Caso resuelto · Revisa el historial completo en el detalle';
  }
  return 'Solicitud cancelada · Se conserva el registro histórico';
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

  const [isEditing, setIsEditing] = useState(false);
  const [editAsunto, setEditAsunto] = useState('');
  const [editDescripcion, setEditDescripcion] = useState('');
  const [editErrors, setEditErrors] = useState({});
  const [isUpdating, setIsUpdating] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [modalActionError, setModalActionError] = useState('');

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
  }, [activeTab, filtroEstado, recargaLista]);

  const faseLista =
    lista.estado === filtroEstado && lista.recarga === recargaLista ? lista.fase : 'cargando';

  const handleOpenDetail = async (ticketId) => {
    setLoadingDetail(true);
    setSelectedTicket(null);
    setIsEditing(false);
    setDetailError('');
    setModalActionError('');
    try {
      const data = await ticketsApi.getDetail(ticketId);
      setSelectedTicket(data.ticket);
      setTicketEvents(data.eventos || []);
      setEditAsunto(data.ticket.asunto);
      setEditDescripcion(data.ticket.descripcion);
    } catch (err) {
      setDetailError(err.message || 'Error al consultar el detalle de la solicitud.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleUpdateTicket = async (e) => {
    e.preventDefault();
    setModalActionError('');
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
      setSelectedTicket(data.ticket);
      setIsEditing(false);
      handleOpenDetail(selectedTicket.id);
      recargarLista();
    } catch (err) {
      setModalActionError(err.message || 'Error al actualizar solicitud');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCancelTicket = async () => {
    setIsCancelling(true);
    setModalActionError('');
    try {
      const data = await ticketsApi.cancel(selectedTicket.id);
      setSelectedTicket(data.ticket);
      handleOpenDetail(selectedTicket.id);
      recargarLista();
    } catch (err) {
      setModalActionError(err.message || 'Error al cancelar la solicitud');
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

      {activeTab === 'nueva' && (
        <>
          <TicketWorkflowGuide rol="solicitante" />
          <CreateTicketForm
            onViewDetail={(ticketId) => {
              setActiveTab('mis_tickets');
              handleOpenDetail(ticketId);
            }}
          />
        </>
      )}

      {activeTab === 'mis_tickets' && (
        <>
          <TicketWorkflowGuide
            rol="solicitante"
            activeStage={filtroEstado}
            onFilterStage={setFiltroEstado}
          />
          <section aria-labelledby="mis-tickets-title" className="card" data-gsap-reveal>
            <div className="section-header-row" style={{ marginBottom: '1.25rem' }}>
              <div>
                <h2 id="mis-tickets-title" className="card-title">Mis solicitudes registradas</h2>
                <p className="card-description" style={{ marginBottom: 0 }}>
                  Consulte el avance, estado e historial de sus requerimientos.
                </p>
              </div>

              <div className="filter-bar" style={{ marginBottom: 0 }}>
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
                  <AlertTriangle size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
                  <span>No se pudieron cargar las solicitudes. Intenta de nuevo.</span>
                </div>
                <button type="button" className="btn-secondary btn-sm btn-with-icon" onClick={recargarLista}>
                  <RefreshCw size={14} aria-hidden="true" />
                  <span>Reintentar consulta</span>
                </button>
              </>
            ) : lista.tickets.length === 0 ? (
              <div className="alert alert-info" role="status">
                <span>No se encontraron solicitudes registradas con el filtro seleccionado.</span>
              </div>
            ) : (
              <div role="feed" aria-label="Lista de mis tickets" className="tickets-feed">
                {lista.tickets.map((t) => (
                  <TicketCard
                    key={t.id}
                    ticket={t}
                    nextStepHint={getSolicitanteNextHint(t)}
                    footerMeta={`Registrado el ${new Date(t.creado_en).toLocaleString('es-CO')}`}
                    actionLabel="Ver detalle e historial"
                    onOpenDetail={handleOpenDetail}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <SolicitanteTicketModal
        ticket={selectedTicket}
        eventos={ticketEvents}
        loadingDetail={loadingDetail}
        isEditing={isEditing}
        editAsunto={editAsunto}
        editDescripcion={editDescripcion}
        editErrors={editErrors}
        isUpdating={isUpdating}
        isCancelling={isCancelling}
        actionError={modalActionError}
        onChangeEditAsunto={setEditAsunto}
        onChangeEditDescripcion={setEditDescripcion}
        onStartEdit={() => setIsEditing(true)}
        onCancelEdit={() => setIsEditing(false)}
        onSubmitUpdate={handleUpdateTicket}
        onCancelTicket={handleCancelTicket}
        onClose={() => setSelectedTicket(null)}
      />
    </div>
  );
}
