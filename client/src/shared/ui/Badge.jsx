import React from 'react';
import {
  CircleDot,
  Clock,
  CheckCircle2,
  XCircle,
  Tag,
} from 'lucide-react';

const STATUS_META = {
  abierto: { label: 'Abierto', Icon: CircleDot },
  en_atencion: { label: 'En atención', Icon: Clock },
  resuelto: { label: 'Resuelto', Icon: CheckCircle2 },
  cancelado: { label: 'Cancelado', Icon: XCircle },
};

export function StatusBadge({ estado }) {
  const meta = STATUS_META[estado] || {
    label: estado || 'Desconocido',
    Icon: CircleDot,
  };
  const Icon = meta.Icon;
  const badgeClass = `badge badge-${estado || 'default'}`;

  return (
    <span className={badgeClass} role="status">
      <Icon size={12} strokeWidth={2.4} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}

export function CategoryBadge({ categoria }) {
  if (!categoria) return null;

  return (
    <span className="badge badge-category">
      <Tag size={12} strokeWidth={2.2} aria-hidden="true" />
      <span>{categoria}</span>
    </span>
  );
}
