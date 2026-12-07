import React from 'react';

const ACTION_LABELS = {
  creacion: 'Solicitud registrada',
  edicion: 'Solicitud editada',
  asignacion: 'Ticket tomado',
  cambio_categoria: 'Categoría actualizada',
  resolucion: 'Ticket resuelto',
  cancelacion: 'Solicitud cancelada',
};

const ROLE_LABELS = { agente: 'Agente de soporte', solicitante: 'Solicitante' };

export function TicketTimeline({ eventos }) {
  return (
    <div className="timeline-section">
      <h3 className="timeline-heading">Historial del ticket</h3>
      {eventos.length === 0 ? (
        <p className="form-hint">Aún no hay movimientos registrados.</p>
      ) : (
        <ol className="events-timeline">
          {eventos.map((evt) => (
            <li key={evt.id} className="event-item">
              <strong className="event-header">{ACTION_LABELS[evt.accion] || evt.accion}</strong>
              <span className="event-time">{evt.actor_nombre} · {ROLE_LABELS[evt.actor_rol] || evt.actor_rol}</span>
              <span className="event-detail">{evt.detalle}</span>
              <time className="event-time" dateTime={evt.creado_en}>
                {new Date(evt.creado_en).toLocaleString('es-CO')}
              </time>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
