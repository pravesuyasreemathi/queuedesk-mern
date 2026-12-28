import Modal from './Modal.jsx';
import { Check } from 'lucide-react';
export default function WorkspaceGuide({ onClose }) {
  return (
    <Modal
      title="A quick workspace guide"
      subtitle="Everything you need to keep work moving."
      onClose={onClose}
    >
      <div className="help-content">
        <h3>1. Capture a request</h3>
        <p>
          Choose New ticket, add a subject, description and requester, then select a priority and
          category.
        </p>
        <h3>2. Give it a home</h3>
        <p>
          Open a ticket to change its status or priority. Choose Edit ticket to assign an owner or
          update its details.
        </p>
        <h3>3. Keep the context</h3>
        <p>
          Add internal notes as work progresses. All changes appear in the ticket’s activity
          history.
        </p>
        <h3>4. Find your focus</h3>
        <p>
          Search by ticket ID, subject, requester or assignee. Combine status, priority and category
          filters, or visit Overview to see the full queue.
        </p>
        <div className="alert info">
          This is a shared demo workspace. Everyone with access can see and edit every ticket. Use
          fictional requester information.
        </div>
        <button className="button primary" onClick={onClose}>
          Got it
          <Check size={15} />
        </button>
      </div>
    </Modal>
  );
}
