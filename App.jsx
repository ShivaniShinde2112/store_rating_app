import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import ChangePassword from './pages/ChangePassword';
import NotFound from './pages/NotFound';
import UserDashboard from './pages/UserDashboard';
import StoreDetails from './pages/StoreDetails';
import StoreOwnerDashboard from './pages/StoreOwnerDashboard';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminStores from './pages/AdminStores';

import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';

const adminLinks = [
  { to: '/admin', label: 'Dashboard' },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/stores', label: 'Stores' },
  { to: '/profile', label: 'Profile' },
  { to: '/change-password', label: 'Change Password' },
];

const userLinks = [
  { to: '/dashboard', label: 'Stores' },
  { to: '/profile', label: 'Profile' },
  { to: '/change-password', label: 'Change Password' },
];

const ownerLinks = [
  { to: '/store-owner', label: 'Dashboard' },
  { to: '/profile', label: 'Profile' },
  { to: '/change-password', label: 'Change Password' },
];

function linksForRole(role) {
  if (role === 'ADMIN') return adminLinks;
  if (role === 'STORE_OWNER') return ownerLinks;
  return userLinks;
}

function LayoutWrapper({ children }) {
  const { user } = useAuth();
  return <DashboardLayout links={linksForRole(user?.role)}>{children}</DashboardLayout>;
}

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />

      <Route
        path="/"
        element={
          user ? (
            <Navigate to={user.role === 'ADMIN' ? '/admin' : user.role === 'STORE_OWNER' ? '/store-owner' : '/dashboard'} replace />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Normal User routes */}
      <Route element={<ProtectedRoute allowedRoles={['USER']} />}>
        <Route path="/dashboard" element={<LayoutWrapper><UserDashboard /></LayoutWrapper>} />
        <Route path="/stores/:storeId" element={<LayoutWrapper><StoreDetails /></LayoutWrapper>} />
      </Route>

      {/* Store Owner routes */}
      <Route element={<ProtectedRoute allowedRoles={['STORE_OWNER']} />}>
        <Route path="/store-owner" element={<LayoutWrapper><StoreOwnerDashboard /></LayoutWrapper>} />
      </Route>

      {/* Admin routes */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route path="/admin" element={<LayoutWrapper><AdminDashboard /></LayoutWrapper>} />
        <Route path="/admin/users" element={<LayoutWrapper><AdminUsers /></LayoutWrapper>} />
        <Route path="/admin/stores" element={<LayoutWrapper><AdminStores /></LayoutWrapper>} />
      </Route>

      {/* Shared authenticated routes */}
      <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'USER', 'STORE_OWNER']} />}>
        <Route path="/profile" element={<LayoutWrapper><Profile /></LayoutWrapper>} />
        <Route path="/change-password" element={<LayoutWrapper><ChangePassword /></LayoutWrapper>} />
      </Route>

      <Route path="/not-found" element={<NotFound />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
