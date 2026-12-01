import React, { useState } from 'react';
import {
  FilePlus2,
  Hand,
  Sparkles,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  GitBranch,
  CircleDot,
  Clock,
  XCircle,
  Check,
} from 'lucide-react';

const WORKFLOW_STEPS = [
  {
    id: 'abierto',
    step: 1,
    title: 'Registro',
    stageTag: 'Abierto',
    description: 'Solicitante registra, edita o cancela',
    filterValue: 'abierto',
    countKey: 'abierto',
    Icon: FilePlus2,
  },
  {
    id: 'en_atencion',
    step: 2,
    title: 'En atención',
    stageTag: 'En atención',
    description: 'Agente toma el ticket de la cola',
    filterValue: 'en_atencion',
    countKey: 'en_atencion',
    Icon: Hand,
  },
  {
    id: 'categoria_ia',
    step: 3,
    title: 'Categoría IA',
    stageTag: 'Clasificación',
    description: 'IA sugiere categoría y agente confirma',
    filterValue: null,
    countKey: null,
    Icon: Sparkles,
  },
  {
    id: 'resuelto',
    step: 4,
    title: 'Cierre',
    stageTag: 'Resuelto',
    description: 'Soporte finalizado con historial',
    filterValue: 'resuelto',
    countKey: 'resuelto',
    Icon: CheckCircle2,
  },
];

const PROGRESS_STEPS = [
  { id: 'abierto', label: 'Abierto', Icon: CircleDot },
  { id: 'en_atencion', label: 'En atención', Icon: Clock },
  { id: 'resuelto', label: 'Resuelto', Icon: CheckCircle2 },
];

export function TicketWorkflowGuide({ rol, activeStage, counts, onFilterStage }) {
  const [expanded, setExpanded] = useState(true);

  const roleSubtitle =
    rol === 'agente'
      ? 'Toma tickets abiertos, apóyate en la IA para categorizar y registra el cierre.'
      : rol === 'solicitante'
      ? 'Sigue el ciclo de tu solicitud desde el registro hasta su resolución final.'
      : 'Ciclo de atención del Help Desk desde el registro hasta el cierre.';

  const handleStageClick = (filterValue) => {
    if (typeof onFilterStage !== 'function' || !filterValue) return;
    onFilterStage(activeStage === filterValue ? '' : filterValue);
  };

  return (
    <section
      className="workflow-guide-banner card"
      aria-label="Guía del flujo de tickets"
      style={{
        padding: '1rem 1.25rem',
        marginBottom: '1.25rem',
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-lg)',
      }}
    >
      <div
        className="workflow-guide-header"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', minWidth: 0 }}>
          <span
            aria-hidden="true"
            style={{
              width: '32px',
              height: '32px',
              borderRadius: 'var(--radius-sm)',
              backgroundColor: 'var(--color-accent-soft)',
              color: 'var(--color-accent)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <GitBranch size={16} />
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <strong style={{ fontSize: '0.9375rem', color: 'var(--color-primary)' }}>
                Flujo de atención Help Desk
              </strong>
              {counts && typeof counts.total === 'number' && (
                <span className="badge badge-category mono-num">
                  {counts.total} en cola
                </span>
              )}
            </div>
            <p className="form-hint" style={{ marginTop: '0.1rem' }}>
              {roleSubtitle}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn-secondary btn-sm btn-with-icon"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          aria-controls="workflow-guide-steps"
        >
          <span>¿Cómo funciona el flujo?</span>
          {expanded ? (
            <ChevronUp size={15} aria-hidden="true" />
          ) : (
            <ChevronDown size={15} aria-hidden="true" />
          )}
        </button>
      </div>

      {expanded && (
        <div
          id="workflow-guide-steps"
          className="workflow-steps-grid"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(142px, 1fr))',
            gap: '0.75rem',
            marginTop: '1rem',
          }}
        >
          {WORKFLOW_STEPS.map((item) => {
            const Icon = item.Icon;
            const isInteractive = typeof onFilterStage === 'function' && Boolean(item.filterValue);
            const isActive = Boolean(item.filterValue) && activeStage === item.filterValue;
            const liveCount =
              counts && item.countKey && typeof counts[item.countKey] === 'number'
                ? counts[item.countKey]
                : null;

            const cardContent = (
              <>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '0.5rem',
                    width: '100%',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '0.4rem',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                      color: isActive ? 'var(--color-accent)' : 'var(--color-text-muted)',
                    }}
                  >
                    <span
                      className="mono-num"
                      style={{
                        width: '20px',
                        height: '20px',
                        borderRadius: '9999px',
                        backgroundColor: isActive ? 'var(--color-accent)' : 'var(--color-surface)',
                        color: isActive ? '#ffffff' : 'var(--color-primary)',
                        border: isActive ? '1px solid var(--color-accent)' : '1px solid var(--color-border-strong)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.7rem',
                      }}
                    >
                      {item.step}
                    </span>
                    <span>{item.stageTag}</span>
                  </span>

                  {liveCount !== null ? (
                    <span
                      className={`badge mono-num ${
                        item.filterValue ? `badge-${item.filterValue}` : 'badge-category'
                      }`}
                    >
                      {liveCount}
                    </span>
                  ) : (
                    <Icon
                      size={15}
                      aria-hidden="true"
                      style={{ color: isActive ? 'var(--color-accent)' : 'var(--color-text-muted)' }}
                    />
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.45rem',
                    marginTop: '0.5rem',
                    color: 'var(--color-primary)',
                    fontWeight: 700,
                    fontSize: '0.875rem',
                  }}
                >
                  <Icon
                    size={15}
                    aria-hidden="true"
                    style={{ color: 'var(--color-accent)', flexShrink: 0 }}
                  />
                  <span>{item.title}</span>
                </div>

                <p
                  style={{
                    marginTop: '0.25rem',
                    fontSize: '0.78125rem',
                    color: 'var(--color-text-muted)',
                    lineHeight: 1.4,
                    textAlign: 'left',
                  }}
                >
                  {item.description}
                </p>
              </>
            );

            const baseStyle = {
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              padding: '0.75rem 0.875rem',
              borderRadius: 'var(--radius-md)',
              border: isActive
                ? '1px solid var(--color-accent)'
                : '1px solid var(--color-border)',
              backgroundColor: isActive
                ? 'var(--color-accent-soft)'
                : 'var(--color-surface-subtle)',
              boxShadow: isActive ? '0 0 0 1px var(--color-accent-border)' : 'none',
              textAlign: 'left',
              width: '100%',
            };

            if (isInteractive) {
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`workflow-step-card is-interactive ${isActive ? 'is-active' : ''}`}
                  style={baseStyle}
                  onClick={() => handleStageClick(item.filterValue)}
                  aria-pressed={isActive}
                  title={`Filtrar por ${item.title}`}
                >
                  {cardContent}
                </button>
              );
            }

            return (
              <div
                key={item.id}
                className="workflow-step-card"
                style={baseStyle}
              >
                {cardContent}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function TicketStepProgress({ estado }) {
  if (estado === 'cancelado') {
    return (
      <div
        className="ticket-step-progress is-cancelled"
        role="status"
        aria-label="Estado del flujo: Cancelado"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
          padding: '0.625rem 0.875rem',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--color-surface-subtle)',
          border: '1px solid var(--color-border-strong)',
          marginBottom: '1rem',
        }}
      >
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', color: 'var(--color-text-secondary)', fontSize: '0.8125rem', fontWeight: 600 }}>
          <XCircle size={16} aria-hidden="true" />
          <span>Flujo finalizado: Solicitud cancelada</span>
        </div>
        <span className="badge badge-cancelado">Cancelado</span>
      </div>
    );
  }

  const activeIndex =
    estado === 'resuelto' ? 2 : estado === 'en_atencion' ? 1 : 0;

  return (
    <nav
      className="ticket-step-progress"
      aria-label="Progreso del ticket"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '0.35rem',
        padding: '0.625rem 0.875rem',
        borderRadius: 'var(--radius-md)',
        backgroundColor: 'var(--color-surface-subtle)',
        border: '1px solid var(--color-border)',
        marginBottom: '1rem',
        overflowX: 'auto',
      }}
    >
      {PROGRESS_STEPS.map((step, index) => {
        const isCompleted = index < activeIndex || (estado === 'resuelto' && index === 2);
        const isCurrent = index === activeIndex && estado !== 'resuelto';
        const Icon = isCompleted ? Check : step.Icon;

        return (
          <React.Fragment key={step.id}>
            <div
              aria-current={isCurrent ? 'step' : undefined}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '9999px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: isCompleted
                    ? 'var(--color-success)'
                    : isCurrent
                    ? 'var(--color-accent)'
                    : 'var(--color-surface)',
                  color: isCompleted || isCurrent ? '#ffffff' : 'var(--color-text-muted)',
                  border:
                    isCompleted || isCurrent
                      ? '1px solid transparent'
                      : '1px solid var(--color-border-strong)',
                }}
              >
                <Icon size={12} strokeWidth={2.5} aria-hidden="true" />
              </span>
              <span
                style={{
                  fontSize: '0.8rem',
                  fontWeight: isCurrent || isCompleted ? 700 : 500,
                  color: isCurrent
                    ? 'var(--color-accent)'
                    : isCompleted
                    ? 'var(--color-primary)'
                    : 'var(--color-text-muted)',
                }}
              >
                {step.label}
              </span>
            </div>

            {index < PROGRESS_STEPS.length - 1 && (
              <div
                aria-hidden="true"
                style={{
                  flex: 1,
                  minWidth: '18px',
                  height: '2px',
                  borderRadius: '9999px',
                  backgroundColor:
                    index < activeIndex ? 'var(--color-success)' : 'var(--color-border-strong)',
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
}
