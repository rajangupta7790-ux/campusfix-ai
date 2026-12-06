import { Link } from 'react-router-dom';
import { Wrench } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-900 text-gold-400 shadow-md">
        <Wrench className="h-7 w-7" />
      </span>
      <p className="mt-5 text-6xl font-bold text-brand-700">404</p>
      <div className="mt-3 h-1 w-14 rounded bg-gold-400" />
      <h1 className="mt-4 text-xl font-semibold text-silver-900">Page not found</h1>
      <p className="mt-1 text-sm text-silver-600">The page you are looking for does not exist.</p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
      >
        Go to the home page
      </Link>
    </div>
  );
}