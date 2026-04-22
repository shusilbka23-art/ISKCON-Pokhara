import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Blogs from './pages/Blogs';
import Events from './pages/Events';
import AdminDashboard from './pages/AdminDashboard';
import BlogDetail from './pages/BlogDetail';
import Donations from './pages/Donations';
import UserLayout from './components/UserLayout';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!user || user.role !== 'ADMIN') return <Navigate to="/home" />;
  return children;
};

const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (user) {
    return user.role === 'ADMIN' ? <Navigate to="/admin" /> : <Navigate to="/home" />;
  }
  return children;
};

const App = () => {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={
              <GuestRoute>
                <Login />
              </GuestRoute>
            } />
            <Route path="/register" element={
              <GuestRoute>
                <Register />
              </GuestRoute>
            } />
            <Route path="/home" element={
              <PrivateRoute>
                <UserLayout>
                  <Dashboard />
                </UserLayout>
              </PrivateRoute>
            } />
            <Route path="/blogs" element={
              <PrivateRoute>
                <UserLayout>
                  <Blogs />
                </UserLayout>
              </PrivateRoute>
            } />
            <Route path="/events" element={
              <PrivateRoute>
                <UserLayout>
                  <Events />
                </UserLayout>
              </PrivateRoute>
            } />
            <Route path="/donations" element={
              <UserLayout>
                <Donations />
              </UserLayout>
            } />
            <Route path="/blogs/:id" element={
              <PrivateRoute>
                <BlogDetail />
              </PrivateRoute>
            } />
            <Route path="/admin" element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            } />
            <Route path="/" element={<Navigate to="/home" />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
};

export default App;
