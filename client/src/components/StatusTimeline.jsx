import StatusBadge from './StatusBadge';
import { formatDate } from '../utils/format';

export default function StatusTimeline({ history }) {
  if (!history?.length) {
    return <p className="text-sm text-silver-500">No history yet.</p>;
  }

  return (
    <ol className="space-y-5 border-l-2 border-silver-200 pl-6">
      {history.map((entry, i) => {
        const latest = i === history.length - 1;
        return (
          <li key={`${entry.status}-${entry.changedAt}-${i}`} className="relative">
            <span
              className={`absolute -left-[33px] top-1 h-3.5 w-3.5 rounded-full border-2 border-white ring-2 ${
                latest ? 'bg-gold-400 ring-gold-200' : 'bg-brand-600 ring-brand-200'
              }`}
            />
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={entry.status} />
              <span className="text-xs text-silver-500">{formatDate(entry.changedAt)}</span>
            </div>
            <p className="mt-1 text-xs text-silver-500">By {entry.changedBy?.name ?? 'System'}</p>
            {entry.note && <p className="mt-1 break-words text-sm text-silver-700">{entry.note}</p>}
          </li>
        );
      })}
    </ol>
  );
}