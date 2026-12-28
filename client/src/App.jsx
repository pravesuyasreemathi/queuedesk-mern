import { useEffect, useState } from 'react';
import {
  MessageSquareText,
  ChevronRight,
  Plus,
  Menu,
  X,
  RefreshCw,
  Check,
  AlertCircle,
} from 'lucide-react';
import { api } from './lib/api.js';
import TicketForm from './components/TicketForm.jsx';
import TicketDetail from './components/TicketDetail.jsx';
import Overview from './components/Overview.jsx';
import Sidebar from './components/Sidebar.jsx';
import TicketQueue from './components/TicketQueue.jsx';
import StatsCards from './components/StatsCards.jsx';
import WorkspaceGuide from './components/WorkspaceGuide.jsx';

const emptyStats = { total: 0, open: 0, inProgress: 0, resolved: 0, urgent: 0 };

export default function App() {
  const [view, setView] = useState('all');
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [priority, setPriority] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [stats, setStats] = useState(emptyStats);
  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const [mobileNav, setMobileNav] = useState(false);

  useEffect(() => {
    if (search === debouncedSearch) return;
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [search, debouncedSearch]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 4000);
    return () => clearTimeout(timer);
  }, [toast]);
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams({ page: String(page), limit: '8', sort });
    if (view !== 'all' && view !== 'overview') params.set('status', view);
    if (debouncedSearch) params.set('search', debouncedSearch);
    if (priority) params.set('priority', priority);
    if (category) params.set('category', category);
    setLoading(true);
    setError('');
    Promise.all([
      api(`/tickets?${params}`, { signal: controller.signal }),
      api('/tickets/stats', { signal: controller.signal }),
    ])
      .then(([list, counts]) => {
        setTickets(list.data);
        setPagination(list.pagination);
        setStats(counts.data);
        if (page > 1 && page > Math.max(1, list.pagination.pages))
          setPage(Math.max(1, list.pagination.pages));
      })
      .catch((error) => {
        if (error.name !== 'AbortError') setError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [view, debouncedSearch, priority, category, sort, page, version]);

  const refresh = () => setVersion((value) => value + 1);
  function navigate(next) {
    setView(next);
    setPage(1);
    setMobileNav(false);
  }
  function resetFilters() {
    setSearch('');
    setPriority('');
    setCategory('');
    setSort('newest');
    setPage(1);
  }
  const currentTitle = view === 'overview' ? 'Workspace overview' : 'Support tickets';

  return (
    <div className="app-shell">
      {mobileNav && (
        <button
          className="nav-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileNav(false)}
        />
      )}
      <Sidebar
        mobileNav={mobileNav}
        view={view}
        stats={stats}
        loading={loading}
        onNavigate={navigate}
        onCreate={() => setModal({ type: 'create' })}
        onHelp={() => setModal({ type: 'help' })}
      />
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobileNav(true)}
            >
              <Menu size={19} />
            </button>
            <span>Workspace</span>
            <ChevronRight size={13} />
            <strong>{view === 'overview' ? 'Overview' : 'Tickets'}</strong>
          </div>
          <div className="topbar-right">
            <span className="today">
              {new Intl.DateTimeFormat('en', {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              }).format(new Date())}
            </span>
            <span className="topbar-divider" />
            <button
              className="icon-button"
              title="Refresh workspace"
              aria-label="Refresh workspace"
              disabled={loading}
              onClick={refresh}
            >
              <RefreshCw size={17} className={loading ? 'spin' : ''} />
            </button>
            <span className="avatar header-avatar lavender" title="Shared demo workspace">
              QD
            </span>
          </div>
        </header>
        <main id="main-content">
          <div className="page-heading">
            <div>
              <div className="eyebrow">A LITTLE ORDER GOES A LONG WAY</div>
              <h1>
                {currentTitle}
                <span className="heading-dot">.</span>
              </h1>
              <p>
                {view === 'overview'
                  ? 'See how things are moving. Find where you can help.'
                  : 'Big questions. Small fixes. Keep them all moving.'}
              </p>
            </div>
            <button
              className="button primary new-ticket"
              onClick={() => setModal({ type: 'create' })}
            >
              <Plus size={17} />
              New ticket
            </button>
          </div>
          <StatsCards stats={stats} loading={loading} onNavigate={navigate} />
          {error && (
            <div className="alert error page-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
              <button onClick={refresh} className="text-button">
                Try again
              </button>
            </div>
          )}
          {view === 'overview' ? (
            <Overview stats={stats} onView={navigate} />
          ) : (
            <TicketQueue
              view={view}
              stats={stats}
              tickets={tickets}
              pagination={pagination}
              loading={loading}
              error={error}
              search={search}
              priority={priority}
              category={category}
              sort={sort}
              page={page}
              onNavigate={navigate}
              onSearch={setSearch}
              onPriority={setPriority}
              onCategory={setCategory}
              onSort={setSort}
              onPage={setPage}
              onReset={resetFilters}
              onOpen={(id) => setModal({ type: 'detail', id })}
              onRetry={refresh}
              onCreate={() => setModal({ type: 'create' })}
            />
          )}
          <footer className="page-footer">
            <span>
              <MessageSquareText size={13} />A calmer queue. A happier team.
            </span>
            <span>
              Made for the work that matters<span className="footer-sparkle">✧</span>
            </span>
          </footer>
        </main>
      </div>
      {modal?.type === 'create' || modal?.type === 'edit' ? (
        <TicketForm
          key={modal.ticket?._id || 'new'}
          ticket={modal.ticket}
          onClose={() => setModal(null)}
          onSaved={(ticket) => {
            refresh();
            setToast(
              modal.type === 'edit' ? 'Changes saved' : `Ticket QD-${ticket.number} created`,
            );
            setModal({ type: 'detail', id: ticket._id });
          }}
        />
      ) : modal?.type === 'detail' ? (
        <TicketDetail
          key={modal.id}
          id={modal.id}
          onClose={() => setModal(null)}
          onChanged={refresh}
          notify={setToast}
          onEdit={(ticket) => setModal({ type: 'edit', ticket })}
        />
      ) : modal?.type === 'help' ? (
        <WorkspaceGuide onClose={() => setModal(null)} />
      ) : null}
      {toast && (
        <div className="toast" role="status">
          <span>
            <Check size={15} />
          </span>
          {toast}
          <button
            className="icon-button"
            aria-label="Dismiss notification"
            onClick={() => setToast('')}
          >
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
