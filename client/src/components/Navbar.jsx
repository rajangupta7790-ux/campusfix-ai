import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Wrench } from 'lucide-react';
import { useAuth } from '../context/useAuth';
import { homePathFor } from '../utils/roles';

const linkClass = ({ isActive }) =>
  `rounded-md border-b-2 px-3 py-1.5 text-sm font-medium transition-colors ${
    isActive
      ? 'border-gold-400 bg-brand-800 text-white'
      : 'border-transparent text-brand-100 hover:bg-brand-800 hover:text-white'
  }`;

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <header className="border-b-2 border-gold-500 bg-brand-900 shadow-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link to={homePathFor(user)} className="flex items-center gap-2 font-bold text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gold-400 text-brand-900">
            <Wrench className="h-4 w-4" />
          </span>
          CampusFix <span className="text-gold-300">AI</span>
        </Link>

        <nav className="flex flex-wrap items-center gap-1">
          {user?.role === 'student' && (
            <>
              <NavLink to="/dashboard" className={linkClass}>
                My complaints
              </NavLink>
              <NavLink to="/complaints/new" className={linkClass}>
                New complaint
              </NavLink>
            </>
          )}
          {user?.role === 'admin' && (
            <>
              <NavLink to="/admin" end className={linkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/admin/complaints" className={linkClass}>
                All complaints
              </NavLink>
            </>
          )}
          <span className="ml-2 hidden text-sm text-brand-200 sm:inline">{user?.name}</span>
          <button
            onClick={handleLogout}
            className="ml-1 inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm font-medium text-brand-100 transition-colors hover:bg-brand-800 hover:text-white"
          >
            <LogOut className="h-4 w-4" />
            Log out
          </button>
        </nav>
      </div>
    </header>
  );
}