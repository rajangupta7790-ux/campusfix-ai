import { useEffect, useState } from 'react';
import { getAssignees, assignComplaint } from '../services/adminApi';
import { parseApiError } from '../utils/errors';
import Button from './Button';
import Alert from './Alert';
import Spinner from './Spinner';

export default function AssignPanel({ complaint, onUpdated }) {
  const [assignees, setAssignees] = useState({ list: null, error: '' });
  const [selected, setSelected] = useState(complaint.assignedTo?.id ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState(null);

  // Load the list of people who can be assigned (admin accounts)
  useEffect(() => {
    let active = true;
    getAssignees()
      .then((list) => active && setAssignees({ list, error: '' }))
      .catch((err) => active && setAssignees({ list: [], error: parseApiError(err).message }));
    return () => {
      active = false;
    };
  }, []);

  async function onAssign() {
    setBusy(true);
    setMessage(null);
    try {
      const updated = await assignComplaint(complaint.id, selected);
      onUpdated(updated);
      setMessage({ type: 'success', text: `Assigned to ${updated.assignedTo?.name}.` });
    } catch (err) {
      setMessage({ type: 'error', text: parseApiError(err).message });
    } finally {
      setBusy(false);
    }
  }

  const resolved = complaint.status === 'Resolved';
  const current = complaint.assignedTo?.id ?? '';

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Assignment</h2>
      <p className="mt-1 text-sm text-slate-600">
        Currently:{' '}
        <strong className="font-medium text-slate-900">{complaint.assignedTo?.name ?? 'Unassigned'}</strong>
      </p>

      <div className="mt-3 space-y-3">
        {message && <Alert type={message.type}>{message.text}</Alert>}
        {assignees.error && <Alert>{assignees.error}</Alert>}

        {assignees.list === null && <Spinner label="Loading staff..." />}

        {assignees.list !== null && resolved && (
          <p className="text-sm text-slate-500">
            A resolved complaint cannot be reassigned. Move it back to In Progress first.
          </p>
        )}

        {assignees.list !== null && !resolved && (
          <>
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              aria-label="Assign to"
              className="block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm"
            >
              <option value="">Choose a person...</option>
              {assignees.list.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} ({a.email})
                </option>
              ))}
            </select>
            <Button onClick={onAssign} loading={busy} disabled={!selected || selected === current}>
              {complaint.assignedTo ? 'Reassign' : 'Assign'}
            </Button>
          </>
        )}
      </div>
    </section>
  );
}