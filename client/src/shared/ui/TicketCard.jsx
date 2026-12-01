import React from 'react';
import { ArrowRight } from 'lucide-react';
import { StatusBadge, CategoryBadge } from './Badge.jsx';

export function TicketCard({ ticket, footerMeta, nextStepHint, actionLabel, emphasizeAction = false, onOpenDetail }) {
  return (
    <article className="ticket-item" data-status={ticket.estado} data-gsap-card>
      <div className="ticket-header">
        <span className="ticket-num">{ticket.numero}</span>
        <div className="ticket-badges">
          <CategoryBadge categoria={ticket.categoria} />
          <StatusBadge estado={ticket.estado} />
        </div>
      </div>
      <h3 className="ticket-title">{ticket.asunto}</h3>
      <p className="ticket-desc">{ticket.descripcion}</p>
      {nextStepHint && <p className="ticket-next-hint">{nextStepHint}</p>}
      <div className="ticket-footer">
        <span className="ticket-footer-meta">{footerMeta}</span>
        <button
          type="button"
          className={`${emphasizeAction ? 'btn-primary' : 'btn-secondary'} btn-sm btn-with-icon`}
          aria-label={`${actionLabel} ${ticket.numero}`}
          onClick={() => onOpenDetail(ticket.id)}
        >
          <span>{actionLabel}</span>
          <ArrowRight size={14} aria-hidden="true" />
        </button>
      </div>
    </article>
  );
}
