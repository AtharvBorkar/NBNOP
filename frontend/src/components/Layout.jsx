import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

const ROUTE_META = {
  '/teacher': {
    title: 'Teacher Dashboard',
    subtitle: 'Overview of your classes, daily lectures, and attendance alerts',
  },
  '/teacher/mark': {
    title: 'Mark Attendance',
    subtitle: 'Record present and absent students for a scheduled lecture',
  },
  '/teacher/report': {
    title: 'Attendance Report',
    subtitle: 'Review attendance percentages, low-attendance alerts, and exports',
  },
  '/student': {
    title: 'My Attendance',
    subtitle: 'Track your overall percentage, subject progress, and absent dates',
  },
};

export default function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  const meta = ROUTE_META[pathname] || {
    title: 'College Attendance',
    subtitle: '',
  };

  return (
    <div className="flex min-h-screen bg-[#F5F7FB]">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          title={meta.title}
          subtitle={meta.subtitle}
          onMenuClick={() => setSidebarOpen(true)}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto w-full max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
