import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClientProvider } from '@tanstack/react-query'
import { Toaster } from 'react-hot-toast'
import { queryClient } from '@/lib/queryClient'
import { useAuth } from '@/hooks/useAuth'

// Layouts
import { CustomerLayout } from '@/components/layout/CustomerLayout'
import { WorkshopLayout } from '@/components/layout/WorkshopLayout'
import { ProtectedRoute } from '@/components/common/ProtectedRoute'
import { AdminLayout } from '@/components/layout/AdminLayout'

// Public pages
import Landing from '@/pages/Landing'
import Login from '@/pages/Login'
import Register from '@/pages/Register'

// Customer pages
import CustomerHome from '@/features/customer/pages/Home'
import CustomerOrders from '@/features/customer/pages/Orders'
import ServiceTracker from '@/features/customer/pages/ServiceTracker'
import WorkshopDetail from '@/features/customer/pages/WorkshopDetail'
import CustomerProfile from '@/features/customer/pages/Profile'
import CustomerGarage from '@/features/customer/pages/Garage'
import CustomerEmergency from '@/features/customer/pages/Emergency'

// Workshop pages
import WorkshopDashboard from '@/features/workshop/pages/Dashboard'
import WorkshopOrderDetail from '@/features/workshop/pages/OrderDetail'
import WorkshopSettings from '@/features/workshop/pages/Settings'
import WorkshopPOS from '@/features/workshop/pages/POS'

// Admin pages
import AdminDashboard from '@/features/admin/pages/AdminDashboard'

function AppRoutes() {
  useAuth() // Initialize auth listener

  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* Guest/Public Tracker */}
      <Route path="/track/:orderId" element={<ServiceTracker />} />

      {/* Customer area */}
      <Route element={<ProtectedRoute />}>
        <Route path="/app" element={<CustomerLayout />}>
          <Route index element={<CustomerHome />} />
          <Route path="orders" element={<CustomerOrders />} />
          <Route path="history" element={<CustomerOrders />} />
          <Route path="track/:orderId" element={<ServiceTracker />} />
          <Route path="workshop/:id" element={<WorkshopDetail />} />
          <Route path="profile" element={<CustomerProfile />} />
          <Route path="garage" element={<CustomerGarage />} />
          <Route path="emergency" element={<CustomerEmergency />} />
        </Route>
      </Route>

      {/* Workshop dashboard */}
      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<WorkshopLayout />}>
          <Route index element={<WorkshopDashboard />} />
          <Route path="orders" element={<WorkshopDashboard />} />
          <Route path="pos" element={<WorkshopPOS />} />
          <Route path="order/:id" element={<WorkshopOrderDetail />} />
          <Route path="settings" element={<WorkshopSettings />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
      {/* Admin Dashboard */}
      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="users" element={<AdminDashboard />} />
          <Route path="workshops" element={<AdminDashboard />} />
          <Route path="locations" element={<AdminDashboard />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppRoutes />
        <Toaster
          position="top-center"
          toastOptions={{
            style: {
              background: '#1e293b',
              color: '#f1f5f9',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '12px',
              fontSize: '14px',
            },
          }}
        />
      </BrowserRouter>
    </QueryClientProvider>
  )
}
