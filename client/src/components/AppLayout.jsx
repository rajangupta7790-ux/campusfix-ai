import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function AppLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-silver-200 bg-white/70 py-4 text-center text-xs text-silver-500">
        CampusFix AI &middot; Campus and hostel maintenance, made simple
      </footer>
    </div>
  );
}