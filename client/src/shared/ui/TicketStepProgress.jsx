import React from 'react';
import { Check, CheckCircle2, CircleDot, Clock, XCircle } from 'lucide-react';

const STEPS = [
  { value: 'abierto', label: 'Abierto', Icon: CircleDot },
  { value: 'en_atencion', label: 'En atención', Icon: Clock },
  { value: 'resuelto', label: 'Resuelto', Icon: CheckCircle2 },
];

export function TicketStepProgress({ estado }) {
  if (estado === 'cancelado') {
    return (
      <p className="ticket-progress-cancelled">
        <XCircle size={19} aria-hidden="true" /> La solicitud fue cancelada.
      </p>
    );
  }

  const currentIndex = STEPS.findIndex((step) => step.value === estado);
  return (
    <ol className="ticket-progress" aria-label="Progreso del ticket">
      {STEPS.map(({ value, label, Icon }, index) => {
        const isCurrent = index === currentIndex;
        const isComplete = index < currentIndex;
        return (
          <li
            key={value}
            className={isCurrent ? 'is-current' : isComplete ? 'is-complete' : undefined}
            aria-current={isCurrent ? 'step' : undefined}
          >
            <span className="ticket-progress-icon" aria-hidden="true">
              {isComplete ? <Check size={14} /> : <Icon size={15} />}
            </span>
            <span>{label}</span>
          </li>
        );
      })}
    </ol>
  );
}
