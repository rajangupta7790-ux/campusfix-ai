import { useState } from 'react';
import { Sparkles, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { classifyComplaint, retryAi } from '../services/adminApi';
import { parseApiError } from '../utils/errors';
import { CATEGORIES, PRIORITIES } from '../utils/constants';
import { formatDate } from '../utils/format';
import PriorityBadge from './PriorityBadge';
import Button from './Button';
import Alert from './Alert';

const selectClass = 'mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm';

// The "key" given by the parent resets these selects whenever the final values change
function DecisionForm({ complaint, busy, onSave }) {
  const [category, setCategory] = useState(complaint.category);
  const [priority, setPriority] = useState(complaint.priority);
  const unchanged =
    complaint.reviewedByAdmin && category === complaint.category && priority === complaint.priority;

  return (
    <div className="mt-3 space-y-3">
      <label className="block text-sm font-medium text-slate-700">
        Category
        <select value={category} onChange={(e) => setCategory(e.target.value)} className={selectClass}>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm font-medium text-slate-700">
        Priority
        <select value={priority} onChange={(e) => setPriority(e.target.value)} className={selectClass}>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </label>
      <Button
        loading={busy === 'save'}
        disabled={Boolean(busy) || unchanged}
        onClick={() => onSave({ category, priority })}
      >
        {complaint.reviewedByAdmin ? 'Save changes' : 'Confirm as final'}
      </Button>
    </div>
  );
}

export default function ClassificationPanel({ complaint, onUpdated }) {
  const [busy, setBusy] = useState('');
  const [message, setMessage] = useState(null);
  const ai = complaint.ai;

  async function run(kind, action, describe) {
    setBusy(kind);
    setMessage(null);
    try {
      const updated = await action();
      onUpdated(updated);
      setMessage(describe(updated));
    } catch (err) {
      setMessage({ type: 'error', text: parseApiError(err).message });
    } finally {
      setBusy('');
    }
  }

  const save = (values) =>
    run('save', () => classifyComplaint(complaint.id, values), () => ({
      type: 'success',
      text: 'Final decision saved.',
    }));

  const accept = () =>
    run(
      'accept',
      () => classifyComplaint(complaint.id, { category: ai.category, priority: ai.priority }),
      () => ({ type: 'success', text: 'AI suggestion accepted as the final decision.' })
    );

  const retry = () =>
    run('retry', () => retryAi(complaint.id), (updated) =>
      updated.ai?.status === 'success'
        ? { type: 'success', text: 'The AI produced a new suggestion.' }
        : { type: 'error', text: `The AI failed again: ${updated.ai?.errorMessage ?? 'unknown reason'}.` }
    );

  const aiMatchesFinal =
    ai?.status === 'success' &&
    complaint.reviewedByAdmin &&
    ai.category === complaint.category &&
    ai.priority === complaint.priority;

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Category and priority</h2>
      <p className="mt-1 text-sm text-slate-500">
        The AI only suggests. The final decision is yours, and the student sees only the final values.
      </p>

      {message && (
        <div className="mt-3">
          <Alert type={message.type}>{message.text}</Alert>
        </div>
      )}

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {/* What the AI said */}
        <div className="rounded-lg border border-purple-200 bg-purple-50 p-4">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-purple-900">
            <Sparkles className="h-4 w-4" />
            AI suggestion
          </h3>

          {ai?.status === 'success' && (
            <div className="mt-3 space-y-2 text-sm text-slate-800">
              <p>
                Category: <strong>{ai.category}</strong>
              </p>
              <p className="flex items-center gap-2">
                Priority: <PriorityBadge priority={ai.priority} />
              </p>
              {ai.summary && <p className="break-words text-slate-700">{ai.summary}</p>}
              {ai.generatedAt && <p className="text-xs text-slate-500">Generated {formatDate(ai.generatedAt)}</p>}
              <div className="pt-1">
                {aiMatchesFinal ? (
                  <p className="inline-flex items-center gap-1 text-xs font-medium text-green-700">
                    <CheckCircle2 className="h-4 w-4" />
                    Matches the final decision
                  </p>
                ) : (
                  <Button loading={busy === 'accept'} disabled={Boolean(busy)} onClick={accept}>
                    Accept suggestion
                  </Button>
                )}
              </div>
            </div>
          )}

          {ai?.status === 'failed' && (
            <div className="mt-3 space-y-3">
              <p className="flex items-start gap-2 text-sm text-red-800">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {ai.errorMessage ?? 'The AI analysis failed.'}
              </p>
              <Button variant="secondary" loading={busy === 'retry'} disabled={Boolean(busy)} onClick={retry}>
                Retry AI analysis
              </Button>
              <p className="text-xs text-slate-500">You can also decide manually on the right.</p>
            </div>
          )}

          {(!ai || ai.status === 'pending') && (
            <div className="mt-3 space-y-3">
              <p className="flex items-start gap-2 text-sm text-slate-700">
                <Clock className="mt-0.5 h-4 w-4 shrink-0" />
                The AI analysis has not finished.
              </p>
              <Button variant="secondary" loading={busy === 'retry'} disabled={Boolean(busy)} onClick={retry}>
                Run AI analysis
              </Button>
            </div>
          )}
        </div>

        {/* What the admin decided */}
        <div
          className={`rounded-lg border p-4 ${
            complaint.reviewedByAdmin ? 'border-green-200 bg-green-50' : 'border-slate-200 bg-slate-50'
          }`}
        >
          <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <CheckCircle2 className={`h-4 w-4 ${complaint.reviewedByAdmin ? 'text-green-600' : 'text-slate-400'}`} />
            Final decision
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            {complaint.reviewedByAdmin
              ? 'Reviewed by an admin.'
              : 'Not reviewed yet. These are only the default values.'}
          </p>
          <DecisionForm
            key={`${complaint.category}|${complaint.priority}|${complaint.reviewedByAdmin}`}
            complaint={complaint}
            busy={busy}
            onSave={save}
          />
        </div>
      </div>
    </section>
  );
}