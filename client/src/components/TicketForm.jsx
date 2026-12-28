import { useRef, useState } from 'react';
import { LoaderCircle, ArrowUpRight } from 'lucide-react';
import { api } from '../lib/api.js';
import { categories, priorityLabels, statusLabels } from '../lib/format.js';
import Modal from './Modal.jsx';

const empty = {
  title: '',
  description: '',
  requester: '',
  email: '',
  category: 'General',
  priority: 'medium',
  status: 'open',
  assignee: '',
};

export default function TicketForm({ ticket, onClose, onSaved }) {
  const [form, setForm] = useState(() =>
    Object.fromEntries(Object.keys(empty).map((key) => [key, ticket?.[key] ?? empty[key]])),
  );
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const set = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value });
    setErrors({ ...errors, [event.target.name]: '' });
  };

  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError('');
    setErrors({});
    try {
      const result = await api(ticket ? `/tickets/${ticket._id}` : '/tickets', {
        method: ticket ? 'PATCH' : 'POST',
        body: form,
      });
      onSaved(result.data);
    } catch (error) {
      setError(error.message);
      setErrors(
        Object.fromEntries((error.details || []).map((detail) => [detail.field, detail.message])),
      );
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  function field(name, label, props = {}) {
    return (
      <label className="field">
        {label}
        <input
          name={name}
          value={form[name]}
          onChange={set}
          aria-invalid={!!errors[name]}
          aria-describedby={errors[name] ? `${name}-error` : undefined}
          {...props}
        />
        {errors[name] && (
          <small className="field-error" id={`${name}-error`}>
            {errors[name]}
          </small>
        )}
      </label>
    );
  }

  return (
    <Modal
      title={ticket ? 'Edit ticket' : 'Create a ticket'}
      subtitle={
        ticket
          ? `Update QD-${ticket.number}`
          : 'A clear description is the first step to a solution.'
      }
      onClose={onClose}
      busy={busy}
    >
      <form onSubmit={submit} className="ticket-form">
        {error && (
          <div className="alert error" role="alert">
            {error}
          </div>
        )}
        <fieldset disabled={busy}>
          {field('title', 'Subject', {
            required: true,
            minLength: 3,
            maxLength: 120,
            placeholder: 'What do you need help with?',
            autoFocus: true,
          })}
          <label className="field">
            Description
            <textarea
              name="description"
              value={form.description}
              onChange={set}
              required
              minLength={10}
              maxLength={5000}
              rows={4}
              placeholder="Share what happened and any helpful details…"
              aria-invalid={!!errors.description}
            />
            {errors.description && <small className="field-error">{errors.description}</small>}
          </label>
          <div className="form-row">
            {field('requester', 'Requester name', {
              required: true,
              minLength: 2,
              maxLength: 80,
              placeholder: 'Alex Morgan',
            })}
            {field('email', 'Requester email', {
              required: true,
              type: 'email',
              maxLength: 254,
              placeholder: 'alex@example.com',
            })}
          </div>
          <div className="form-row">
            <label className="field">
              Category
              <select name="category" aria-label="Category" value={form.category} onChange={set}>
                {categories.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Priority
              <select name="priority" aria-label="Priority" value={form.priority} onChange={set}>
                {Object.entries(priorityLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <div className="form-row">
            {field('assignee', 'Assignee (optional)', { maxLength: 80, placeholder: 'Unassigned' })}
            <label className="field">
              Status
              <select name="status" aria-label="Status" value={form.status} onChange={set}>
                {Object.entries(statusLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </fieldset>
        <div className="modal-footer">
          <button type="button" className="button secondary" onClick={onClose} disabled={busy}>
            Cancel
          </button>
          <button className="button primary" type="submit" disabled={busy}>
            {busy ? <LoaderCircle className="spin" size={16} /> : <ArrowUpRight size={16} />}
            {ticket ? 'Save changes' : 'Create ticket'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
