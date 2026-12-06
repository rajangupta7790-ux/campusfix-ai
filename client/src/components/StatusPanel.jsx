import { useState } from 'react';
import { changeStatus } from '../services/adminApi';
import { parseApiError } from '../utils/errors';
import { useToast } from '../context/useToast';
import { STATUSES } from '../utils/constants';
import Button from './Button';
import StatusBadge from './StatusBadge';

// Mirrors the server's rule: one step forward or one step back. The server checks it again.
const NEXT = {
  Open: ['Assigned'],
  Assigned: ['In Progress', 'Open'],
  'In Progress': ['Resolved', 'Assigned'],
  Resolved: ['In Progress'],
};

export default function StatusPanel({ complaint, onUpdated }) {
  const toast = useToast();
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState('');

  const options = NEXT[complaint.status] ?? [];
  const hasAssignee = Boolean(complaint.assignedTo);

  async function move(status) {
    setBusy(status);
    try {
      const updated = await changeStatus(complaint.id, { status, note: note.trim() || undefined });
      onUpdated(updated);
      setNote('');
      toast.success(`Status changed to ${status}.`);
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setBusy('');
    }
  }

  return (
    <section className="rounded-xl border border-silver-200 bg-white p-4 shadow-sm">
      <h2 className="text-base font-semibold text-silver-900">Status</h2>
      <p className="mt-1 flex items-center gap-2 text-sm text-silver-600">
        Currently <StatusBadge status={complaint.status} />
      </p>

      <div className="mt-3 space-y-3">
        <div>
          <label htmlFor="status-note" className="block text-sm font-medium text-silver-700">
            Note (optional)
          </label>
          <input
            id="status-note"
            value={note}
            maxLength={300}
            onChange={(e) => setNote(e.target.value)}
            placeholder="For example: Electrician is on the way"
            className="mt-1 block w-full rounded-lg border border-silver-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
          />
          <p className="mt-1 text-xs text-silver-500">The student can see this note in the history.</p>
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
          <p className="text-xs text-silver-500">Assign this complaint to someone before moving it forward.</p>
        )}
      </div>
    </section>
  );
}