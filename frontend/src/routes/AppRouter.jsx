import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import AppLayout from '../layouts/AppLayout'
import ProtectedRoute from './ProtectedRoute'
import LoginPage from '../pages/LoginPage'
import ClientsPage from '../pages/ClientsPage'
import ClientDetailPage from '../pages/ClientDetailPage'
import EmployeesPage from '../pages/EmployeesPage'
import PendingLoansPage from '../pages/PendingLoansPage'
import AllLoansPage from '../pages/AllLoansPage'
import NewClientPage from '../pages/NewClientPage'
import IssueCardPage from '../pages/IssueCardPage'

function RootRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'empleado') return <Navigate to="/employee" replace />
  return <Navigate to={`/client/${user.id}`} replace />
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        <Route path="/" element={<RootRedirect />} />

        {/* Employee routes */}
        <Route path="/employee" element={
          <ProtectedRoute roles={['empleado']}>
            <AppLayout><EmployeesPage /></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/employee/loans" element={
          <ProtectedRoute roles={['empleado']}>
            <AppLayout><PendingLoansPage /></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/employee/loans/all" element={
          <ProtectedRoute roles={['empleado']}>
            <AppLayout><AllLoansPage /></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/employee/new-client" element={
          <ProtectedRoute roles={['empleado']}>
            <AppLayout><NewClientPage /></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/employee/issue-card" element={
          <ProtectedRoute roles={['empleado']}>
            <AppLayout><IssueCardPage /></AppLayout>
          </ProtectedRoute>
        } />

        {/* Client routes - empleado can view all, cliente only their own */}
        <Route path="/client" element={
          <ProtectedRoute roles={['empleado']}>
            <AppLayout><ClientsPage /></AppLayout>
          </ProtectedRoute>
        } />
        <Route path="/client/:id" element={
          <ProtectedRoute>
            <AppLayout><ClientDetailPage /></AppLayout>
          </ProtectedRoute>
        } />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
