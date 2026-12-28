import { Ticket, Inbox, CircleDashed, CheckCheck, ArrowUpRight } from 'lucide-react';
export default function StatsCards({ stats, loading, onNavigate }) {
  const statCards = [
    {
      label: 'Total tickets',
      value: stats.total,
      Icon: Ticket,
      color: 'purple',
      caption: 'Every conversation, in one place',
      key: 'all',
    },
    {
      label: 'Open',
      value: stats.open,
      Icon: Inbox,
      color: 'blue',
      caption: 'Waiting for a helping hand',
      key: 'open',
    },
    {
      label: 'In progress',
      value: stats.inProgress,
      Icon: CircleDashed,
      color: 'amber',
      caption: 'Good things are in motion',
      key: 'in_progress',
    },
    {
      label: 'Resolved',
      value: stats.resolved,
      Icon: CheckCheck,
      color: 'green',
      caption: 'A little less on your plate',
      key: 'resolved',
    },
  ];
  return (
    <div className="stats-grid">
      {statCards.map(({ label, value, Icon, color, caption, key }) => (
        <button className={`stat-card ${color}`} key={label} onClick={() => onNavigate(key)}>
          <div className="stat-top">
            <span>{label}</span>
            <span className="stat-icon">
              <Icon size={18} />
            </span>
          </div>
          <strong className="stat-value">
            {loading && !stats.total ? (
              <span className="stat-placeholder">—</span>
            ) : (
              value.toString().padStart(2, '0')
            )}
          </strong>
          <span className="stat-caption">{caption}</span>
          <ArrowUpRight className="stat-arrow" size={15} />
        </button>
      ))}
    </div>
  );
}
