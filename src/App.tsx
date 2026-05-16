// src/App.tsx
import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { useEffect, useState } from 'react'
import { checkAuth } from './api/client'

// Auth Pages
import LoginPage from './pages/auth/LoginPage'

// Admin Pages
import AdminMonitoring from './pages/admin/Monitoring'
import AdminTrips from './pages/admin/Trips'
import AdminTripDetail from './pages/admin/TripDetail'
import AdminTripNew from './pages/admin/TripNew'
import AdminVehicles from './pages/admin/Vehicles'
import AdminLocations from './pages/admin/Locations'
import AdminProducts from './pages/admin/Products'
import AdminPrices from './pages/admin/Prices'

// Warehouse Pages
import WarehousePage from './pages/warehouse/WarehousePage'

// Driver Pages
import DriverDashboard from './pages/driver/Dashboard'
import DriverLoading from './pages/driver/Loading'
import DriverUnloading from './pages/driver/Unloading'
import DriverProfile from './pages/driver/Profile'

// Shared Components
import ProtectedRoute from './components/auth/ProtectedRoute'
import Layout from './components/layout/Layout'
import LoadingSpinner from './components/common/LoadingSpinner'

// Services
import { wsService } from './services/websocket.service'
import { offlineService } from './services/offline.service'

function App() {
  const { user, setUser, token } = useAuthStore()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const initAuth = async () => {
      try {
        const userData = await checkAuth()
        if (userData) {
          setUser(userData as any) // Временное приведение типов
        }
      } catch (error) {
        console.error('Auth check failed:', error)
      } finally {
        setIsLoading(false)
      }
    }
    initAuth()
  }, [setUser])

  // Initialize WebSocket connection when authenticated
  useEffect(() => {
    if (token) {
      wsService.connect()
      offlineService.startAutoSync()
    }
    
    return () => {
      wsService.disconnect()
      offlineService.stopAutoSync()
    }
  }, [token])

  if (isLoading) {
    return <LoadingSpinner />
  }

  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      
      <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        {/* Redirect root based on role */}
        <Route index element={
          user?.role === 'admin' 
            ? <Navigate to="/admin/monitoring" replace />
            : user?.role === 'warehouse'
            ? <Navigate to="/warehouse" replace />
            : <Navigate to="/driver/dashboard" replace />
        } />
        
        {/* Admin Routes */}
        <Route path="admin/dashboard" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Navigate to="/admin/monitoring" replace />
          </ProtectedRoute>
        } />
        <Route path="admin/monitoring" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminMonitoring />
          </ProtectedRoute>
        } />
        <Route path="admin/trips" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminTrips />
          </ProtectedRoute>
        } />
        <Route path="admin/trips/new" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminTripNew />
          </ProtectedRoute>
        } />
        <Route path="admin/trip/:id" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminTripDetail />
          </ProtectedRoute>
        } />
        <Route path="admin/vehicles" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminVehicles />
          </ProtectedRoute>
        } />
        <Route path="admin/locations" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminLocations />
          </ProtectedRoute>
        } />
        <Route path="admin/products" element={
          <ProtectedRoute allowedRoles={['admin', 'warehouse']}>
            <AdminProducts />
          </ProtectedRoute>
        } />
        <Route path="admin/prices" element={
          <ProtectedRoute allowedRoles={['admin']}>
            <AdminPrices />
          </ProtectedRoute>
        } />

        {/* Warehouse Routes */}
        <Route path="warehouse" element={
          <ProtectedRoute allowedRoles={['warehouse', 'admin']}>
            <WarehousePage />
          </ProtectedRoute>
        } />

        {/* Driver Routes */}
        <Route path="driver/dashboard" element={
          <ProtectedRoute allowedRoles={['driver']}>
            <DriverDashboard />
          </ProtectedRoute>
        } />
        <Route path="driver/trip/:id/loading" element={
          <ProtectedRoute allowedRoles={['driver']}>
            <DriverLoading />
          </ProtectedRoute>
        } />
        <Route path="driver/trip/:id/unloading" element={
          <ProtectedRoute allowedRoles={['driver']}>
            <DriverUnloading />
          </ProtectedRoute>
        } />
        <Route path="driver/profile" element={
          <ProtectedRoute allowedRoles={['driver']}>
            <DriverProfile />
          </ProtectedRoute>
        } />

        {/* Catch all */}
        <Route path="*" element={
          user?.role === 'admin' 
            ? <Navigate to="/admin/monitoring" replace />
            : user?.role === 'warehouse'
            ? <Navigate to="/warehouse" replace />
            : <Navigate to="/driver/dashboard" replace />
        } />
      </Route>
    </Routes>
  )
}

export default App
