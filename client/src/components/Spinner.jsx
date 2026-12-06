export default function Spinner({ label = 'Loading...' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-10 text-silver-500">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-silver-300 border-t-brand-600" />
      <span className="text-sm">{label}</span>
    </div>
  );
}