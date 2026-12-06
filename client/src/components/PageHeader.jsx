// Page title with a small gold accent line, and an optional action on the right
export default function PageHeader({ title, subtitle, children }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3 border-b border-silver-200 pb-4">
      <div>
        <h1 className="text-2xl font-bold text-brand-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-silver-600">{subtitle}</p>}
        <div className="mt-2 h-1 w-12 rounded bg-gold-400" />
      </div>
      {children}
    </div>
  );
}