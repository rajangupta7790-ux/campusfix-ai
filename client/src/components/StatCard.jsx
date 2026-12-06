import { Link } from 'react-router-dom';

const tones = {
  slate: 'text-silver-900',
  amber: 'text-amber-600',
  blue: 'text-sky-600',
  indigo: 'text-indigo-600',
  green: 'text-brand-600',
  purple: 'text-gold-600', // "Needs review" uses the gold accent
};

export default function StatCard({ label, value, tone = 'slate', to }) {
  const content = (
    <>
      <p className="text-xs font-semibold uppercase tracking-wide text-silver-500">{label}</p>
      <p className={`mt-1 text-3xl font-bold ${tones[tone]}`}>{value}</p>
    </>
  );
  const classes = 'rounded-xl border border-silver-200 border-t-4 border-t-gold-400 bg-white p-4 shadow-sm';

  return to ? (
    <Link to={to} className={`${classes} block transition hover:border-brand-300 hover:shadow-md`}>
      {content}
    </Link>
  ) : (
    <div className={classes}>{content}</div>
  );
}