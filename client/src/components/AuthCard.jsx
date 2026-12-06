import { ClipboardList, ShieldCheck, Sparkles, Wrench } from 'lucide-react';

const features = [
  { Icon: ClipboardList, text: 'Report a problem in under a minute' },
  { Icon: Sparkles, text: 'AI helps the team sort and prioritise' },
  { Icon: ShieldCheck, text: 'Track every update, step by step' },
];

export default function AuthCard({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Brand panel: only on large screens */}
      <aside className="hidden flex-col justify-between bg-gradient-to-br from-brand-950 via-brand-900 to-brand-700 p-10 text-white lg:flex">
        <div className="flex items-center gap-2 text-lg font-bold">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold-400 text-brand-900">
            <Wrench className="h-5 w-5" />
          </span>
          CampusFix <span className="text-gold-300">AI</span>
        </div>

        <div>
          <div className="mb-4 h-1 w-16 rounded bg-gold-400" />
          <h2 className="text-3xl font-bold leading-tight">
            Fix campus problems, <span className="text-gold-300">faster.</span>
          </h2>
          <p className="mt-3 max-w-md text-brand-100">
            One place for students to report hostel and campus issues, and for the maintenance team to
            handle them.
          </p>
          <ul className="mt-8 space-y-4">
            {features.map(({ Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-brand-50">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-gold-300">
                  <Icon className="h-4 w-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-brand-200">&copy; CampusFix AI</p>
      </aside>

      {/* Form side */}
      <div className="flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <div className="mb-6 flex items-center justify-center gap-2 font-bold text-brand-800 lg:hidden">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-400 text-brand-900">
              <Wrench className="h-4 w-4" />
            </span>
            CampusFix <span className="text-gold-600">AI</span>
          </div>

          <div className="rounded-xl border border-silver-200 border-t-4 border-t-gold-400 bg-white p-6 shadow-lg">
            <h1 className="text-xl font-semibold text-silver-900">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-silver-500">{subtitle}</p>}
            <div className="mt-5">{children}</div>
          </div>
          {footer && <p className="mt-4 text-center text-sm text-silver-600">{footer}</p>}
        </div>
      </div>
    </div>
  );
}