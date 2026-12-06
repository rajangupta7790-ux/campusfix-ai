import { AlertCircle, CheckCircle2, Info } from 'lucide-react';

const styles = {
  error: { box: 'border-red-200 bg-red-50 text-red-800', Icon: AlertCircle, icon: 'text-red-500' },
  success: { box: 'border-brand-200 bg-brand-50 text-brand-800', Icon: CheckCircle2, icon: 'text-brand-600' },
  info: { box: 'border-gold-200 bg-gold-50 text-gold-900', Icon: Info, icon: 'text-gold-600' },
};

export default function Alert({ type = 'error', children }) {
  const { box, Icon, icon } = styles[type];
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-sm ${box}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${icon}`} />
      <div className="min-w-0 flex-1 break-words">{children}</div>
    </div>
  );
}