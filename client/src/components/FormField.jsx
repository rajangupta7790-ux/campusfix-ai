export default function FormField({ label, name, error, hint, as: Component = 'input', ...inputProps }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-silver-700">
        {label}
      </label>
      <Component
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${name}-error` : undefined}
        className={`mt-1 block w-full rounded-lg border bg-white px-3 py-2 text-sm text-silver-900 shadow-sm outline-none transition focus:ring-2 ${
          error
            ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
            : 'border-silver-300 focus:border-brand-500 focus:ring-brand-200'
        }`}
        {...inputProps}
      />
      {hint && !error && <p className="mt-1 text-xs text-silver-500">{hint}</p>}
      {error && (
        <p id={`${name}-error`} className="mt-1 text-xs text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}