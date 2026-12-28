import { ArrowUpRight, Inbox, CircleDashed, CheckCheck } from 'lucide-react';

export default function Overview({ stats, onView }) {
  const rows = [
    {
      key: 'open',
      label: 'Open',
      count: stats.open,
      color: '#8270eb',
      Icon: Inbox,
      detail: 'Ready for a first look',
    },
    {
      key: 'in_progress',
      label: 'In progress',
      count: stats.inProgress,
      color: '#e5a049',
      Icon: CircleDashed,
      detail: 'Your team is on it',
    },
    {
      key: 'resolved',
      label: 'Resolved',
      count: stats.resolved,
      color: '#55ae94',
      Icon: CheckCheck,
      detail: 'One less thing to worry about',
    },
  ];
  const resolutionRate = stats.total ? Math.round((stats.resolved / stats.total) * 100) : 0;
  return (
    <div className="overview-grid">
      <section className="panel distribution">
        <div className="panel-heading">
          <div>
            <h2>A clearer picture of your queue</h2>
            <p>The current status of every ticket in your workspace.</p>
          </div>
          <span className="category-tag">All time</span>
        </div>
        <div className="stacked-bar" aria-label="Ticket status distribution">
          {rows
            .filter((row) => row.count > 0)
            .map((row) => (
              <span
                key={row.key}
                style={{ background: row.color, width: `${(row.count / stats.total) * 100}%` }}
                title={`${row.label}: ${row.count}`}
              />
            ))}
        </div>
        <div className="distribution-rows">
          {rows.map(({ key, label, count, color, Icon, detail }) => (
            <button key={key} onClick={() => onView(key)}>
              <span className="distribution-icon" style={{ color, background: `${color}14` }}>
                <Icon size={20} />
              </span>
              <span>
                <strong>{label}</strong>
                <small>{detail}</small>
              </span>
              <b>{count}</b>
              <ArrowUpRight size={17} />
            </button>
          ))}
        </div>
      </section>
      <section className="panel resolution">
        <span className="eyebrow">THE BIG PICTURE</span>
        <div className="resolution-ring" style={{ '--progress': `${resolutionRate}%` }}>
          <div>
            <strong>
              {resolutionRate}
              <small>%</small>
            </strong>
            <span>resolved</span>
          </div>
        </div>
        <h2>Every resolution counts.</h2>
        <p>
          {stats.resolved} of {stats.total} tickets have been resolved. Keep the momentum going.
        </p>
        <button className="button secondary" onClick={() => onView('all')}>
          Explore your tickets
          <ArrowUpRight size={15} />
        </button>
      </section>
    </div>
  );
}
