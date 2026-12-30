import { Calendar, Menu } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { USE_MOCK_DATA } from '../services/api';

export default function Navbar({ title = 'Dashboard', subtitle, onMenuClick }) {
  const { user } = useAuth();

  const formattedDate = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  const initials = (user?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        {/* Mobile menu button */}
        <button
          type="button"
          onClick={onMenuClick}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
            {title}
          </h1>
          {subtitle && (
            <p className="hidden truncate text-xs text-slate-500 sm:block">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {USE_MOCK_DATA && (
          <span className="hidden rounded-full bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-[#EA580C] ring-1 ring-orange-200/70 md:inline-flex">
            Demo Data
          </span>
        )}

        <div className="hidden items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 sm:flex">
          <Calendar className="h-3.5 w-3.5 text-slate-400" />
          <span>{formattedDate}</span>
        </div>

        <div className="flex items-center gap-2.5 pl-1">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-slate-800 leading-tight">
              {user?.name || 'User'}
            </p>
            <p className="text-xs capitalize text-slate-500 leading-tight">
              {user?.role || 'Member'}
            </p>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#1E2A47] text-xs font-semibold text-white shadow-sm">
            {initials}
          </div>
        </div>
      </div>
    </header>
  );
}
