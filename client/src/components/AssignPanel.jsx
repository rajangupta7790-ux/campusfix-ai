import { useEffect, useState } from 'react';
import { getAssignees, assignComplaint } from '../services/adminApi';
import { parseApiError } from '../utils/errors';
import { useToast } from '../context/useToast';
import Button from './Button';
import Alert from './Alert';
import Spinner from './Spinner';

export default function AssignPanel({ complaint, onUpdated }) {
  const toast = useToast();
  const [assignees, setAssignees] = useState({ list: null, error: '' });
  const [selected, setSelected] = useState(complaint.assignedTo?.id ?? '');
  const [busy, setBusy] = useState(false);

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
    try {
      const updated = await assignComplaint(complaint.id, selected);
      onUpdated(updated);
      toast.success(`Assigned to ${updated.assignedTo?.name}.`);
    } catch (err) {
      toast.error(parseApiError(err).message);
    } finally {
      setBusy(false);
    }
  }

  const resolved = complaint.status === 'Resolved';
  const current = complaint.assignedTo?.id ?? '';

  return (
    <section className="rounded-xl border border-silver-200 bg-white p-4 shadow-sm">
      <h2 className="text-base font-semibold text-silver-900">Assignment</h2>
      <p className="mt-1 text-sm text-silver-600">
        Currently:{' '}
        <strong className="font-semibold text-brand-700">{complaint.assignedTo?.name ?? 'Unassigned'}</strong>
      </p>

      <div className="mt-3 space-y-3">
        {assignees.error && <Alert>{assignees.error}</Alert>}

        {assignees.list === null && <Spinner label="Loading staff..." />}

        {assignees.list !== null && resolved && (
          <p className="text-sm text-silver-500">
            A resolved complaint cannot be reassigned. Move it back to In Progress first.
          </p>
        )}

        {assignees.list !== null && !resolved && (
          <>
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              aria-label="Assign to"
              className="block w-full rounded-lg border border-silver-300 bg-white px-3 py-2 text-sm shadow-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-200"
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