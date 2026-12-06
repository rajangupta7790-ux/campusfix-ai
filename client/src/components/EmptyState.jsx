import { Inbox } from 'lucide-react';

export default function EmptyState({ title, text, children }) {
  return (
    <div className="rounded-xl border border-dashed border-silver-300 bg-white px-4 py-12 text-center">
      <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <Inbox className="h-7 w-7" />
      </span>
      <h2 className="mt-3 text-base font-semibold text-silver-900">{title}</h2>
      {text && <p className="mt-1 text-sm text-silver-500">{text}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}