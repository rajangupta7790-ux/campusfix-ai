const variants = {
  primary: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700 disabled:bg-brand-300',
  secondary:
    'border border-silver-300 bg-white text-silver-700 shadow-sm hover:bg-silver-50 disabled:opacity-50',
  gold: 'bg-gold-400 text-silver-900 shadow-sm hover:bg-gold-300 disabled:opacity-50',
};

export default function Button({ variant = 'primary', loading = false, className = '', children, ...props }) {
  return (
    <button
      {...props}
      disabled={loading || props.disabled}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${variants[variant]} ${className}`}
    >
      {loading && (
        <span
          className={`h-4 w-4 animate-spin rounded-full border-2 ${
            variant === 'primary' ? 'border-white/40 border-t-white' : 'border-silver-300 border-t-brand-600'
          }`}
        />
      )}
      {children}
    </button>
  );
}