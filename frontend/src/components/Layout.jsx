import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { USE_MOCK_DATA } from '../services/api';

const TEACHER_TABS = [
  { to: '/teacher', label: 'Overview', end: true },
  { to: '/teacher/mark', label: 'Mark Attendance' },
  { to: '/teacher/report', label: 'Report' },
];

const STUDENT_TABS = [
  { to: '/student', label: 'My Attendance', end: true },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const tabs = user?.role === 'student' ? STUDENT_TABS : TEACHER_TABS;

  async function handleLogout() {
    await logout();
    navigate('/login', { replace: true });
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F9F8] text-[#182A4E]">
      {/* Register Top Header & Index Tabs (no sidebar) */}
      <header className="bg-[#FFFFFF] border-b-2 border-[#182A4E] sticky top-0 z-30">
        {/* Top folio masthead */}
        <div className="relative pl-6 pr-3 sm:pl-14 sm:pr-6 lg:pl-20 lg:pr-10">
          {/* Red margin line through masthead */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-3 w-[1.5px] bg-[#C8423B] sm:left-8 lg:left-12"
          />

          <div className="flex items-center justify-between gap-3 py-3 border-b border-[#C9D8E4]">
            <div className="min-w-0">
              <div className="flex items-center gap-2.5">
                <span className="font-heading text-base font-bold tracking-tight text-[#182A4E] sm:text-lg">
                  Attendance Register
                </span>
                {USE_MOCK_DATA && (
                  <span className="hidden border border-[#C8423B] px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#C8423B] sm:inline-block">
                    Sample Data
                  </span>
                )}
              </div>
              <p className="hidden text-xs text-[#4A5E7E] sm:block">
                Department of {user?.department || 'Computer Science'}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div className="hidden text-right sm:block">
                <p className="text-xs font-semibold text-[#182A4E] leading-tight">
                  {user?.name || 'User'}
                </p>
                <p className="text-[11px] uppercase tracking-wider text-[#4A5E7E] leading-tight">
                  {user?.role || 'Member'}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="border border-[#182A4E] bg-[#FFFFFF] px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#182A4E] hover:bg-[#182A4E] hover:text-[#FFFFFF]"
              >
                Sign out
              </button>
            </div>
          </div>

          {/* Register-style index tabs along the top */}
          <nav
            aria-label="Register sections"
            className="flex flex-wrap items-end gap-1 pt-2.5"
          >
            {tabs.map(({ to, label, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  isActive
                    ? 'relative z-10 -mb-[2px] whitespace-nowrap border-x border-t-[3px] border-x-[#182A4E] border-t-[#C8423B] border-b-2 border-b-[#F7F9F8] bg-[#F7F9F8] px-2.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#182A4E] sm:px-5 sm:text-[13px]'
                    : 'whitespace-nowrap border-x border-t border-[#C9D8E4] bg-[#EDF2F4] px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#4A5E7E] hover:text-[#182A4E] sm:px-5 sm:text-[13px]'
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      {/* Ruled Ledger Page Body with Red Margin Line */}
      <div className="relative flex-1 ledger-paper">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-3 w-[1.5px] bg-[#C8423B] sm:left-8 lg:left-12"
        />
        <main className="pl-6 pr-3 py-5 sm:pl-14 sm:pr-6 sm:py-6 lg:pl-20 lg:pr-10">
          <div className="mx-auto w-full max-w-[1280px]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
