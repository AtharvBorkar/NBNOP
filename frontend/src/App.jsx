import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import PlaceholderPage from './pages/PlaceholderPage';

function RootRedirect() {
  const { user, isAuthenticated, initializing } = useAuth();
  if (initializing) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'student' ? '/student' : '/teacher'} replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          {/* Teacher routes */}
          <Route
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route
              path="/teacher"
              element={
                <PlaceholderPage
                  title="Teacher Dashboard (Coming Next)"
                  description="You are signed in as a teacher! This preview confirms the responsive Sidebar, Navbar, StatCard, and Table components with loading, empty, and error states."
                  showLayoutPreview
                />
              }
            />
            <Route
              path="/teacher/mark"
              element={
                <PlaceholderPage
                  title="Mark Attendance"
                  description="Class, subject, date, and time selectors with present/absent switches, Mark all present, search, live count, and confirmation popup."
                />
              }
            />
            <Route
              path="/teacher/report"
              element={
                <PlaceholderPage
                  title="Attendance Report"
                  description="Filterable attendance percentage table highlighting students below 75% with Excel export."
                />
              }
            />
          </Route>

          {/* Student routes */}
          <Route
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route
              path="/student"
              element={
                <PlaceholderPage
                  title="Student Dashboard"
                  description="Overall percentage circle chart, subject-wise bars, absent dates, and warning banner when below 75%."
                  showLayoutPreview
                />
              }
            />
          </Route>

          <Route path="/" element={<RootRedirect />} />
          <Route path="*" element={<RootRedirect />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
