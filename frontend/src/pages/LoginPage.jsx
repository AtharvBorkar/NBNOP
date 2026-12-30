import { useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  Loader2,
  Lock,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { USE_MOCK_DATA } from '../services/api';

const DEMO_ACCOUNTS = [
  {
    label: 'Teacher Demo',
    username: 'prof.sharma',
    password: 'password123',
    hint: 'Dr. Ananya Sharma • /teacher',
  },
  {
    label: 'Student Demo',
    username: 'rahul.verma',
    password: 'password123',
    hint: 'Rahul Verma • /student',
  },
];

export default function LoginPage() {
  const { user, isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (isAuthenticated && user) {
    const home = user.role === 'student' ? '/student' : '/teacher';
    return <Navigate to={home} replace />;
  }

  function fillDemoAccount(account) {
    setUsername(account.username);
    setPassword(account.password);
    setError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!username.trim()) {
      setError('Please enter your username.');
      return;
    }
    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      const signedInUser = await login({ username, password });
      const defaultPath = signedInUser.role === 'student' ? '/student' : '/teacher';
      const requestedPath = location.state?.from?.pathname;
      const isAllowedRedirect =
        requestedPath &&
        (signedInUser.role === 'student'
          ? requestedPath.startsWith('/student')
          : requestedPath.startsWith('/teacher'));

      navigate(isAllowedRedirect ? requestedPath : defaultPath, { replace: true });
    } catch (err) {
      setError(err.message || 'Sign in failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F7FB] lg:grid lg:grid-cols-12">
      {/* Left branding panel */}
      <aside className="relative overflow-hidden bg-[#1E2A47] px-6 py-10 text-white sm:px-10 lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:px-12 lg:py-14">
        {/* Subtle decorative circles */}
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#2563EB]/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-blue-400/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#2563EB] shadow-md">
            <GraduationCap className="h-6 w-6 text-white" />
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight leading-none">AttendX</p>
            <p className="mt-1 text-xs font-medium text-slate-300 leading-none">
              College Attendance System
            </p>
          </div>
        </div>

        <div className="relative mt-8 lg:mt-0">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl lg:text-4xl lg:leading-tight">
            Simple, accurate attendance tracking for every lecture.
          </h2>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-300 sm:text-base">
            Mark daily classes in seconds, monitor students below 75%, and give
            students a clear view of their attendance record.
          </p>

          <ul className="mt-8 hidden space-y-3.5 text-sm text-slate-200 lg:block">
            <li className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#4ADE80]" />
              <span>Instant present/absent marking with live counts</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#FB923C]" />
              <span>Automatic low-attendance alerts below 75%</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-blue-400" />
              <span>Subject-wise reports and Excel export for faculty</span>
            </li>
          </ul>
        </div>

        <div className="relative mt-8 hidden items-center gap-5 text-xs text-slate-300 lg:flex">
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#16A34A]" />
            Present
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
            Absent
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#EA580C]" />
            Below 75%
          </span>
        </div>
      </aside>

      {/* Right login form panel */}
      <main className="flex items-center justify-center px-4 py-10 sm:px-8 lg:col-span-7 lg:py-12">
        <div className="w-full max-w-md">
          <div className="card p-6 sm:p-8">
            <div className="mb-7">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Sign in to your account
              </h1>
              <p className="mt-1.5 text-sm text-slate-500">
                Enter your college username and password to continue.
              </p>
            </div>

            {error && (
              <div
                className="mb-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-[#DC2626]"
                role="alert"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              <div>
                <label
                  htmlFor="username"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Username
                </label>
                <div className="relative">
                  <User
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="username"
                    name="username"
                    type="text"
                    autoComplete="username"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="e.g. prof.sharma or rahul.verma"
                    disabled={submitting}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 disabled:bg-slate-50 disabled:text-slate-500"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Password
                </label>
                <div className="relative">
                  <Lock
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                    aria-hidden="true"
                  />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="Enter your password"
                    disabled={submitting}
                    className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 disabled:bg-slate-50 disabled:text-slate-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1D4ED8] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/40 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            {USE_MOCK_DATA && (
              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Demo Accounts (Sample Data)
                </p>
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {DEMO_ACCOUNTS.map((account) => (
                    <button
                      key={account.username}
                      type="button"
                      onClick={() => fillDemoAccount(account)}
                      className="rounded-xl border border-slate-200 bg-slate-50/80 px-3 py-2.5 text-left transition hover:border-[#2563EB]/40 hover:bg-blue-50/60"
                    >
                      <span className="block text-xs font-semibold text-slate-800">
                        {account.label}
                      </span>
                      <span className="mt-0.5 block text-[11px] text-slate-500">
                        {account.hint}
                      </span>
                    </button>
                  ))}
                </div>
                <p className="mt-2.5 text-[11px] text-slate-400">
                  Password for both demo accounts:{' '}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-slate-600">
                    password123
                  </code>
                </p>
              </div>
            )}
          </div>

          <p className="mt-5 text-center text-xs text-slate-400">
            Connected via <span className="font-medium text-slate-500">src/services/authService.js</span>{' '}
            • Ready for Django (<code className="text-slate-500">attendance / core</code>)
          </p>
        </div>
      </main>
    </div>
  );
}
