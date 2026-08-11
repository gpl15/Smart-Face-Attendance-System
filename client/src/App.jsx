import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import DashboardLayout from './pages/DashboardLayout';
import Overview from './pages/Overview';
import FaceAttendance from './pages/FaceAttendance';
import ManageUsers from './pages/ManageUsers';
import AttendanceManagement from './pages/AttendanceManagement';
import Reports from './pages/Reports';
import Profile from './pages/Profile';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:token" element={<ResetPassword />} />

          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Overview />} />
            <Route
              path="scan"
              element={
                <ProtectedRoute roles={['admin', 'teacher']}>
                  <FaceAttendance />
                </ProtectedRoute>
              }
            />
            <Route
              path="students"
              element={
                <ProtectedRoute roles={['admin', 'teacher']}>
                  <ManageUsers />
                </ProtectedRoute>
              }
            />
            <Route path="attendance" element={<AttendanceManagement />} />
            <Route
              path="reports"
              element={
                <ProtectedRoute roles={['admin', 'teacher']}>
                  <Reports />
                </ProtectedRoute>
              }
            />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Routes>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
