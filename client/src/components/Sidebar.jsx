import {
  LayoutGrid,
  Inbox,
  Circle,
  CircleDashed,
  CheckCheck,
  MessageSquareText,
  Sparkles,
  ArrowUpRight,
  LifeBuoy,
} from 'lucide-react';
const navItems = [
  { key: 'all', label: 'All tickets', Icon: Inbox, stat: 'total' },
  { key: 'open', label: 'Open', Icon: Circle, stat: 'open' },
  { key: 'in_progress', label: 'In progress', Icon: CircleDashed, stat: 'inProgress' },
  { key: 'resolved', label: 'Resolved', Icon: CheckCheck, stat: 'resolved' },
];
export default function Sidebar({ mobileNav, view, stats, loading, onNavigate, onCreate, onHelp }) {
  return (
    <aside className={`sidebar ${mobileNav ? 'is-open' : ''}`}>
      <a className="brand" href="/" aria-label="QueueDesk home">
        <span className="brand-symbol">
          <MessageSquareText size={21} />
        </span>
        QueueDesk<span className="brand-dot">.</span>
      </a>
      <div className="workspace-switch">
        <span className="workspace-symbol">S</span>
        <div>
          <strong>Support workspace</strong>
          <small>Team workspace</small>
        </div>
        <span className="workspace-badge">QD</span>
      </div>
      <div className="nav-section">
        <span className="nav-label">WORKSPACE</span>
        <button
          className={`nav-item ${view === 'overview' ? 'active' : ''}`}
          aria-current={view === 'overview' ? 'page' : undefined}
          onClick={() => onNavigate('overview')}
        >
          <LayoutGrid size={18} />
          <span>Overview</span>
        </button>
      </div>
      <div className="nav-section">
        <span className="nav-label">SUPPORT</span>
        {navItems.map(({ key, label, Icon, stat }) => (
          <button
            key={key}
            className={`nav-item ${view === key ? 'active' : ''}`}
            aria-current={view === key ? 'page' : undefined}
            onClick={() => onNavigate(key)}
          >
            <Icon size={18} />
            <span>{label}</span>
            <small>{loading && !stats.total ? '–' : stats[stat]}</small>
          </button>
        ))}
      </div>
      <div className="sidebar-note">
        <span className="note-symbol">
          <Sparkles size={19} />
        </span>
        <strong>Less noise. More progress.</strong>
        <p>
          A shared space for the things
          <br />
          that need your team’s attention.
        </p>
        <button onClick={onCreate}>
          Start a conversation
          <ArrowUpRight size={14} />
        </button>
      </div>
      <div className="sidebar-bottom">
        <button className="help-link" onClick={onHelp}>
          <LifeBuoy size={17} />
          Workspace guide
          <ArrowUpRight size={14} />
        </button>
        <div className="workspace-user">
          <span className="avatar lavender">QD</span>
          <div>
            <strong>Demo workspace</strong>
            <small>Shared team access</small>
          </div>
          <span className="online-dot" title="Single shared workspace" />
        </div>
      </div>
    </aside>
  );
}
