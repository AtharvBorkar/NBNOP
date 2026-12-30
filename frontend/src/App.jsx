import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import MarkAttendancePage from './pages/MarkAttendancePage';
import PlaceholderPage from './pages/PlaceholderPage';

function RootRedirect() {
  const { user, isAuthenticated, initializing } = useAuth();
  if (initializing) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Navigate to={user.role === 'student' ? '/student' : '/teacher/mark'} replace />;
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
                  title="Overview"
                  description="Teacher overview will be redesigned in the register layout after Mark Attendance is reviewed."
                  ctaTo="/teacher/mark"
                  ctaLabel="Open Mark Attendance"
                />
              }
            />
            <Route path="/teacher/mark" element={<MarkAttendancePage />} />
            <Route
              path="/teacher/report"
              element={
                <PlaceholderPage
                  title="Register Report"
                  description="A real register grid with students as rows, dates as columns, and roll number and name fixed on the left will be built next."
                  ctaTo="/teacher/mark"
                  ctaLabel="Back to Mark Attendance"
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
                  title="My Attendance"
                  description="A month calendar of P and A marks with a single clear attendance target line will be built in the register style next."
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
