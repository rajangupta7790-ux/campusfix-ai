import { Sparkles, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';

const base =
  'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset';

export default function AiStatusBadge({ complaint }) {
  if (complaint.reviewedByAdmin) {
    return (
      <span className={`${base} bg-brand-50 text-brand-800 ring-brand-200`} title="An admin confirmed the final values">
        <CheckCircle2 className="h-3 w-3" />
        Reviewed
      </span>
    );
  }

  const ai = complaint.ai;
  if (ai?.status === 'success') {
    return (
      <span
        className={`${base} bg-gold-50 text-gold-800 ring-gold-300`}
        title={`AI suggests: ${ai.category}, ${ai.priority} priority`}
      >
        <Sparkles className="h-3 w-3" />
        AI suggestion
      </span>
    );
  }
  if (ai?.status === 'failed') {
    return (
      <span className={`${base} bg-red-50 text-red-700 ring-red-200`} title={ai.errorMessage ?? 'AI analysis failed'}>
        <AlertTriangle className="h-3 w-3" />
        AI failed
      </span>
    );
  }
  return (
    <span className={`${base} bg-silver-100 text-silver-600 ring-silver-200`} title="AI analysis has not finished">
      <Clock className="h-3 w-3" />
      AI pending
    </span>
  );
}