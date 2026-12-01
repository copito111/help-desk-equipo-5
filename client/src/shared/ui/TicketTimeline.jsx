import React from 'react';

export function TicketTimeline({ eventos, title = 'Historial de eventos y trazabilidad' }) {
  return (
    <div className="timeline-section">
      <h4 className="timeline-heading">{title}</h4>
      <div className="events-timeline" role="list">
        {eventos.map((evt) => (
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
  );
}
