import { useEffect, useRef, useState } from 'react';
import {
  Clock3,
  Mail,
  Pencil,
  Send,
  Trash2,
  LoaderCircle,
  MessageSquare,
  Activity,
} from 'lucide-react';
import { api } from '../lib/api.js';
import { statusLabels, priorityLabels, fullDate, relativeDate } from '../lib/format.js';
import { StatusBadge, PriorityBadge, Avatar } from './Badge.jsx';
import Modal from './Modal.jsx';

export default function TicketDetail({ id, onClose, onChanged, onEdit, notify }) {
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [note, setNote] = useState('');
  const submitting = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    api(`/tickets/${id}`, { signal: controller.signal })
      .then((result) => setTicket(result.data))
      .catch((error) => {
        if (error.name !== 'AbortError') setError(error.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [id]);

  async function mutate(path, method, body) {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    try {
      const result = await api(`/tickets/${id}${path}`, { method, body });
      if (method === 'DELETE') {
        onChanged();
        onClose();
        notify('Ticket deleted');
        return;
      }
      setTicket(result.data);
      onChanged();
      if (path === '/notes') {
        setNote('');
        notify('Note added');
      } else notify('Ticket updated');
    } catch (error) {
      setError(error.message);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <Modal
      title={ticket ? `QD-${ticket.number}` : 'Ticket details'}
      subtitle={ticket ? `Created ${fullDate(ticket.createdAt)}` : ''}
      onClose={onClose}
      wide
      busy={busy}
    >
      {error && (
        <div className="alert error detail-alert" role="alert">
          {error}
        </div>
      )}
      {loading ? (
        <div className="loading-block">
          <LoaderCircle className="spin" size={24} />
          Loading ticket…
        </div>
      ) : ticket ? (
        <>
          <div className="detail-title">
            <div className="detail-badges">
              <StatusBadge value={ticket.status} />
              <PriorityBadge value={ticket.priority} />
              <span className="category-tag">{ticket.category}</span>
            </div>
            <h3>{ticket.title}</h3>
            <p className="description">{ticket.description}</p>
          </div>
          <div className="detail-grid">
            <div className="detail-main">
              <div className="requester-card">
                <Avatar name={ticket.requester} />
                <div>
                  <strong>{ticket.requester}</strong>
                  <span>
                    <Mail size={12} />
                    {ticket.email}
                  </span>
                </div>
                <small>Requester</small>
              </div>
              <h4 className="section-label">
                <Activity size={16} />
                Activity & notes
              </h4>
              <div className="timeline">
                {[...ticket.activity].reverse().map((item) => (
                  <div key={item._id} className={`timeline-item ${item.kind}`}>
                    <span className="timeline-dot">
                      {item.kind === 'note' ? <MessageSquare size={12} /> : <span />}
                    </span>
                    <div>
                      <p>{item.message}</p>
                      <time dateTime={item.createdAt} title={fullDate(item.createdAt)}>
                        {relativeDate(item.createdAt)}
                      </time>
                    </div>
                  </div>
                ))}
              </div>
              <form
                className="note-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  mutate('/notes', 'POST', { message: note });
                }}
              >
                <label htmlFor="note">Add an internal note</label>
                <textarea
                  id="note"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Add context for your team…"
                  required
                  maxLength={2000}
                  rows={3}
                  disabled={busy}
                />
                <button className="button secondary" disabled={busy || !note.trim()}>
                  <Send size={14} />
                  Add note
                </button>
              </form>
            </div>
            <aside className="detail-properties">
              <h4>Ticket properties</h4>
              <label className="field">
                Status
                <select
                  aria-label="Status"
                  value={ticket.status}
                  onChange={(event) => mutate('', 'PATCH', { status: event.target.value })}
                  disabled={busy}
                >
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <option value={value} key={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                Priority
                <select
                  aria-label="Priority"
                  value={ticket.priority}
                  onChange={(event) => mutate('', 'PATCH', { priority: event.target.value })}
                  disabled={busy}
                >
                  {Object.entries(priorityLabels).map(([value, label]) => (
                    <option value={value} key={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
              <div className="property">
                <span>Assignee</span>
                {ticket.assignee ? (
                  <div className="person">
                    <Avatar name={ticket.assignee} small />
                    <strong>{ticket.assignee}</strong>
                  </div>
                ) : (
                  <p className="muted">Unassigned</p>
                )}
              </div>
              <div className="property">
                <span>Last updated</span>
                <p>
                  <Clock3 size={13} />
                  {relativeDate(ticket.updatedAt)}
                </p>
              </div>
              <button
                className="button secondary full"
                disabled={busy}
                onClick={() => onEdit(ticket)}
              >
                <Pencil size={14} />
                Edit ticket
              </button>
            </aside>
          </div>
          <div className="detail-bottom">
            {confirmDelete ? (
              <div className="delete-confirm" role="alert">
                <span>Delete this ticket and its history permanently?</span>
                <button
                  className="button secondary"
                  disabled={busy}
                  onClick={() => setConfirmDelete(false)}
                >
                  Keep ticket
                </button>
                <button
                  className="button danger"
                  disabled={busy}
                  onClick={() => mutate('', 'DELETE')}
                >
                  {busy ? 'Deleting…' : 'Delete permanently'}
                </button>
              </div>
            ) : (
              <button
                className="text-button destructive"
                disabled={busy}
                onClick={() => setConfirmDelete(true)}
              >
                <Trash2 size={14} />
                Delete ticket
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="empty-state">
          <p>This ticket could not be loaded.</p>
          <button className="button secondary" onClick={onClose}>
            Back to tickets
          </button>
        </div>
      )}
    </Modal>
  );
}
