export const statusLabels = { open: 'Open', in_progress: 'In progress', resolved: 'Resolved' };
export const priorityLabels = { low: 'Low', medium: 'Medium', high: 'High', urgent: 'Urgent' };
export const categories = ['General', 'Technical', 'Billing', 'Feature request'];
export function initials(name) {
  return name
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}
export function avatarColor(name) {
  return ['lavender', 'blue', 'peach', 'mint'][
    Array.from(name).reduce((sum, char) => sum + char.charCodeAt(0), 0) % 4
  ];
}
export function dateLabel(value) {
  return new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(value));
}
export function fullDate(value) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(
    new Date(value),
  );
}
export function relativeDate(value) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  if (minutes < 10080) return `${Math.floor(minutes / 1440)}d ago`;
  return dateLabel(value);
}
