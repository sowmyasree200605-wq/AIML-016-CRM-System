import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Customers from './pages/Customers';
import CustomerDetails from './pages/CustomerDetails';
import Deals from './pages/Deals';
import Team from './pages/Team';
import Leads from './pages/Leads';
import Tasks from './pages/Tasks';

// Route protection component
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requireAdmin && user.role !== 'ROLE_ADMIN') {
    return <Navigate to="/" replace />;
  }

  return children;
};

// Main Layout Wrapper
const AppLayout = ({ children, title }) => {
  return (
    <div className="app-layout">
      <Sidebar />
      <div style={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
        <Header title={title} />
        <main className="main-content">
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public Authentication Path */}
          <Route path="/login" element={<Login />} />

          {/* Secure CRM System Paths */}
          <Route path="/" element={
            <ProtectedRoute>
              <AppLayout title="Executive Overview">
                <Dashboard />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/customers" element={
            <ProtectedRoute>
              <AppLayout title="Customer Directory">
                <Customers />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/customers/:id" element={
            <ProtectedRoute>
              <AppLayout title="Customer Communication Timeline">
                <CustomerDetails />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/deals" element={
            <ProtectedRoute>
              <AppLayout title="Sales Pipeline">
                <Deals />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/leads" element={
            <ProtectedRoute>
              <AppLayout title="Leads Directory">
                <Leads />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/tasks" element={
            <ProtectedRoute>
              <AppLayout title="Tasks Agenda">
                <Tasks />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/users" element={
            <ProtectedRoute requireAdmin={true}>
              <AppLayout title="Team Settings">
                <Team />
              </AppLayout>
            </ProtectedRoute>
          } />

          {/* Fallback Redirection */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
