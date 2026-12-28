import { ArrowDown, ArrowUp, ChevronsUp, Minus, Check, Circle, CircleDashed } from 'lucide-react';
import { priorityLabels, statusLabels, avatarColor, initials } from '../lib/format.js';

export function StatusBadge({ value }) {
  const Icon = { open: Circle, in_progress: CircleDashed, resolved: Check }[value];
  return (
    <span className={`badge status-${value}`}>
      <Icon size={12} strokeWidth={2.3} />
      {statusLabels[value]}
    </span>
  );
}
export function PriorityBadge({ value }) {
  const Icon = { low: ArrowDown, medium: Minus, high: ArrowUp, urgent: ChevronsUp }[value];
  return (
    <span className={`priority priority-${value}`}>
      <Icon size={14} />
      {priorityLabels[value]}
    </span>
  );
}
export function Avatar({ name, small = false }) {
  return (
    <span aria-hidden="true" className={`avatar ${avatarColor(name)} ${small ? 'small' : ''}`}>
      {initials(name)}
    </span>
  );
}
