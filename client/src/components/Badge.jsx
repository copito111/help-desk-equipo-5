import React from 'react';

const STATUS_LABELS = {
  abierto: 'Abierto',
  en_atencion: 'En atención',
  resuelto: 'Resuelto',
  cancelado: 'Cancelado',
};

export function StatusBadge({ estado }) {
  const label = STATUS_LABELS[estado] || estado || 'Desconocido';
  const badgeClass = `badge badge-${estado || 'default'}`;

  return (
    <span className={badgeClass} role="status">
      <span aria-hidden="true">●</span>
      {label}
    </span>
  );
}

export function CategoryBadge({ categoria }) {
  if (!categoria) return null;

  return (
    <span className="badge" style={{ backgroundColor: '#f1f5f9', color: '#334155', borderColor: '#cbd5e1' }}>
      Categoría: {categoria}
    </span>
  );
}
