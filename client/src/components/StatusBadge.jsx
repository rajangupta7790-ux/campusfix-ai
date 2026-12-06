const styles = {
  Open: 'bg-amber-50 text-amber-800 ring-amber-200',
  Assigned: 'bg-sky-50 text-sky-800 ring-sky-200',
  'In Progress': 'bg-indigo-50 text-indigo-800 ring-indigo-200',
  Resolved: 'bg-brand-50 text-brand-800 ring-brand-200',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        styles[status] ?? 'bg-silver-100 text-silver-700 ring-silver-200'
      }`}
    >
      {status}
    </span>
  );
}