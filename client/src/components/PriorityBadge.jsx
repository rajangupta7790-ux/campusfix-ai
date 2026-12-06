const styles = {
  Low: 'bg-silver-100 text-silver-700 ring-silver-300',
  Medium: 'bg-amber-50 text-amber-800 ring-amber-200',
  High: 'bg-red-50 text-red-700 ring-red-200',
};

export default function PriorityBadge({ priority }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset ${
        styles[priority] ?? 'bg-silver-100 text-silver-700 ring-silver-300'
      }`}
    >
      {priority}
    </span>
  );
}