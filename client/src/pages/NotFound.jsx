import { Link } from 'react-router-dom';
import { useToast } from '../context/useToast';

export default function NotFound() {
  const toast = useToast();

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="text-5xl font-bold text-brand-600">404</p>
      <h1 className="mt-3 text-lg font-semibold text-silver-900">Page not found</h1>
      <p className="mt-1 text-sm text-silver-600">The page you are looking for does not exist.</p>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button onClick={() => toast.success('Complaint submitted successfully.')} className="rounded-md bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700">
          Success toast
        </button>
        <button onClick={() => toast.error('Could not reach the server. Please try again.')} className="rounded-md bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700">
          Error toast
        </button>
        <button onClick={() => toast.info('Your session ended. Please log in again.')} className="rounded-md bg-gold-400 px-3 py-2 text-sm font-medium text-silver-900 hover:bg-gold-500">
          Info toast
        </button>
      </div>

      <Link to="/" className="mt-5 text-sm font-medium text-brand-700 hover:underline">
        Go to the home page
      </Link>
    </div>
  );
}