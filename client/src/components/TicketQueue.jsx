import {
  Search,
  X,
  SlidersHorizontal,
  ChevronDown,
  ArrowDownWideNarrow,
  ArrowUpRight,
  Inbox,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { Avatar, StatusBadge, PriorityBadge } from './Badge.jsx';
import { dateLabel, fullDate, relativeDate, categories } from '../lib/format.js';
export default function TicketQueue({
  view,
  stats,
  tickets,
  pagination,
  loading,
  error,
  search,
  priority,
  category,
  sort,
  page,
  onNavigate,
  onSearch,
  onPriority,
  onCategory,
  onSort,
  onPage,
  onReset,
  onOpen,
  onRetry,
  onCreate,
}) {
  const activeFilters = !!(search || priority || category);
  return (
    <section className="panel ticket-panel" aria-label="Ticket queue">
      <div className="queue-heading">
        <div>
          <h2>
            Your ticket queue<span className="count-pill">{pagination.total}</span>
          </h2>
          <p>A place for every request. A path to every resolution.</p>
        </div>
        <span className="live-label">
          <span />
          {loading ? 'Updating' : error ? 'Connection issue' : 'Up to date'}
        </span>
      </div>
      <div className="queue-tabs" role="group" aria-label="Filter by status">
        {[
          { key: 'all', label: 'All tickets', count: stats.total },
          { key: 'open', label: 'Open', count: stats.open },
          { key: 'in_progress', label: 'In progress', count: stats.inProgress },
          { key: 'resolved', label: 'Resolved', count: stats.resolved },
        ].map((tab) => (
          <button
            key={tab.key}
            className={view === tab.key ? 'active' : ''}
            aria-pressed={view === tab.key}
            onClick={() => onNavigate(tab.key)}
          >
            {tab.label}
            <span>{tab.count}</span>
          </button>
        ))}
      </div>
      <div className="queue-toolbar">
        <div className="search-field">
          <Search size={17} />
          <input
            type="search"
            value={search}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Search tickets, people, or ID…"
            aria-label="Search tickets"
          />
          {search && (
            <button className="icon-button" aria-label="Clear search" onClick={() => onSearch('')}>
              <X size={14} />
            </button>
          )}
          <span className="search-hint">⌕</span>
        </div>
        <div className="toolbar-filters">
          <label className={`filter-select ${priority ? 'selected' : ''}`}>
            <SlidersHorizontal size={14} />
            <select
              aria-label="Filter by priority"
              value={priority}
              onChange={(event) => {
                onPriority(event.target.value);
                onPage(1);
              }}
            >
              <option value="">Priority</option>
              <option value="urgent">Urgent</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <ChevronDown size={13} />
          </label>
          <label className={`filter-select category-filter ${category ? 'selected' : ''}`}>
            <select
              aria-label="Filter by category"
              value={category}
              onChange={(event) => {
                onCategory(event.target.value);
                onPage(1);
              }}
            >
              <option value="">Category</option>
              {categories.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
            <ChevronDown size={13} />
          </label>
          <label className="filter-select sort-select">
            <ArrowDownWideNarrow size={14} />
            <select
              aria-label="Sort tickets"
              value={sort}
              onChange={(event) => {
                onSort(event.target.value);
                onPage(1);
              }}
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="priority">Priority first</option>
            </select>
            <ChevronDown size={13} />
          </label>
          {activeFilters && (
            <button className="text-button reset-filters" onClick={onReset}>
              Reset
            </button>
          )}
        </div>
      </div>
      <div className={`table-container ${loading ? 'is-loading' : ''}`} aria-busy={loading}>
        <table>
          <thead>
            <tr>
              <th className="subject-column">Ticket</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Assignee</th>
              <th>Created</th>
              <th>
                <span className="sr-only">Open ticket</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket._id}>
                <td>
                  <button className="ticket-subject" onClick={() => onOpen(ticket._id)}>
                    <span className="ticket-meta">
                      <span className="ticket-id">QD-{ticket.number}</span>
                      <span className="category-mini">{ticket.category}</span>
                    </span>
                    <strong>{ticket.title}</strong>
                    <span className="requester-name">
                      {ticket.requester}
                      <span>·</span>
                      {ticket.email}
                    </span>
                  </button>
                </td>
                <td>
                  <StatusBadge value={ticket.status} />
                </td>
                <td>
                  <PriorityBadge value={ticket.priority} />
                </td>
                <td>
                  {ticket.assignee ? (
                    <span className="person">
                      <Avatar name={ticket.assignee} small />
                      <span>{ticket.assignee}</span>
                    </span>
                  ) : (
                    <span className="unassigned">
                      <span>–</span>Unassigned
                    </span>
                  )}
                </td>
                <td>
                  <time dateTime={ticket.createdAt} title={fullDate(ticket.createdAt)}>
                    {dateLabel(ticket.createdAt)}
                  </time>
                  <span className="table-relative">{relativeDate(ticket.createdAt)}</span>
                </td>
                <td>
                  <button
                    className="row-open icon-button"
                    aria-label={`Open QD-${ticket.number}`}
                    onClick={() => onOpen(ticket._id)}
                  >
                    <ArrowUpRight size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && !tickets.length ? (
          <div className="loading-block">
            <LoaderCircle className="spin" size={24} />
            <p>Getting your queue ready…</p>
          </div>
        ) : (
          !tickets.length && (
            <div className="empty-state">
              <span className="empty-icon">
                <Inbox size={27} />
              </span>
              <h3>
                {error
                  ? 'Your queue is taking a moment'
                  : activeFilters
                    ? 'No tickets match your filters'
                    : view === 'all'
                      ? 'Your next conversation starts here'
                      : 'All clear here'}
              </h3>
              <p>
                {error
                  ? 'Check that the API and MongoDB are running, then retry.'
                  : activeFilters
                    ? 'Try a different search or clear your filters.'
                    : 'Create a ticket to give your team something to work on.'}
              </p>
              <button
                className="button secondary"
                onClick={error ? onRetry : activeFilters ? onReset : onCreate}
              >
                {error ? 'Try again' : activeFilters ? 'Clear filters' : 'Create your first ticket'}
              </button>
            </div>
          )
        )}
      </div>
      <div className="table-footer">
        <span>
          {pagination.total ? (
            <>
              Showing{' '}
              <strong>
                {(page - 1) * 8 + 1}–{Math.min(page * 8, pagination.total)}
              </strong>{' '}
              of <strong>{pagination.total}</strong> tickets
            </>
          ) : (
            'No tickets to show'
          )}
        </span>
        <div className="pagination">
          <button
            className="icon-button"
            aria-label="Previous page"
            disabled={page <= 1 || loading}
            onClick={() => onPage(page - 1)}
          >
            <ChevronLeft size={16} />
          </button>
          <span>
            Page {page} of {Math.max(1, pagination.pages)}
          </span>
          <button
            className="icon-button"
            aria-label="Next page"
            disabled={page >= pagination.pages || loading}
            onClick={() => onPage(page + 1)}
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
