import { useState } from 'react';
import { changeStatus } from '../services/adminApi';
import { parseApiError } from '../utils/errors';
import { STATUSES } from '../utils/constants';
import Button from './Button';
import Alert from './Alert';
import StatusBadge from './StatusBadge';

// Mirrors the server's rule: one step forward or one step back. The server checks it again.
const NEXT = {
  Open: ['Assigned'],
  Assigned: ['In Progress', 'Open'],
  'In Progress': ['Resolved', 'Assigned'],
  Resolved: ['In Progress'],
};

export default function StatusPanel({ complaint, onUpdated }) {
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState(null);

  const options = NEXT[complaint.status] ?? [];
  const hasAssignee = Boolean(complaint.assignedTo);

  async function move(status) {
    setBusy(status);
    setMessage(null);
    try {
      const updated = await changeStatus(complaint.id, { status, note: note.trim() || undefined });
      onUpdated(updated);
      setNote('');
      setMessage({ type: 'success', text: `Status changed to ${status}.` });
    } catch (err) {
      setMessage({ type: 'error', text: parseApiError(err).message });
    } finally {
      setBusy('');
    }
  }

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Status</h2>
      <p className="mt-1 flex items-center gap-2 text-sm text-slate-600">
        Currently <StatusBadge status={complaint.status} />
      </p>

      <div className="mt-3 space-y-3">
        {message && <Alert type={message.type}>{message.text}</Alert>}

        <div>
          <label htmlFor="status-note" className="block text-sm font-medium text-slate-700">
            Note (optional)
          </label>
          <input
            id="status-note"
            value={note}
            maxLength={300}
            onChange={(e) => setNote(e.target.value)}
            placeholder="For example: Electrician is on the way"
            className="mt-1 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="mt-1 text-xs text-slate-500">The student can see this note in the history.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {options.map((next) => {
            const forward = STATUSES.indexOf(next) > STATUSES.indexOf(complaint.status);
            const needsAssignee = next !== 'Open' && !hasAssignee;
            return (
              <Button
                key={next}
                variant={forward ? 'primary' : 'secondary'}
                loading={busy === next}
                disabled={Boolean(busy) || needsAssignee}
                onClick={() => move(next)}
              >
                {forward ? `Mark as ${next}` : `Move back to ${next}`}
              </Button>
            );
          })}
        </div>

        {!hasAssignee && complaint.status !== 'Resolved' && (
          <p className="text-xs text-slate-500">Assign this complaint to someone before moving it forward.</p>
        )}
      </div>
    </section>
  );
}